// ============================================================
// AI Agent Platform - API Service
// ============================================================

import type {
  ApiResponse,
  AuthResponse,
  User,
  Agent,
  Conversation,
  Message,
} from '../types';

const BASE_URL = '/api';

// Token management
const getToken = (): string | null => localStorage.getItem('token');
const setToken = (token: string): void => localStorage.setItem('token', token);
export const removeToken = (): void => localStorage.removeItem('token');
export const hasToken = (): boolean => !!getToken();

// Generic fetch wrapper
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    removeToken();
    window.location.href = '/login';
    throw new Error('未授权，请重新登录');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: '请求失败' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
}

// ==================== Auth API ====================

export async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await request<ApiResponse<AuthResponse>>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setToken(res.data.token);
  return res.data;
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  const res = await request<ApiResponse<AuthResponse>>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  setToken(res.data.token);
  return res.data;
}

export async function getCurrentUser(): Promise<User> {
  const res = await request<ApiResponse<User>>('/auth/me');
  return res.data;
}

// ==================== Agent API ====================

export async function listAgents(): Promise<Agent[]> {
  const res = await request<ApiResponse<Agent[]>>('/agents');
  return res.data;
}

export async function getAgent(id: number): Promise<Agent> {
  const res = await request<ApiResponse<Agent>>(`/agents/${id}`);
  return res.data;
}

export async function createAgent(data: Partial<Agent>): Promise<Agent> {
  const res = await request<ApiResponse<Agent>>('/agents', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res.data;
}

export async function updateAgent(id: number, data: Partial<Agent>): Promise<Agent> {
  const res = await request<ApiResponse<Agent>>(`/agents/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return res.data;
}

export async function deleteAgent(id: number): Promise<void> {
  await request(`/agents/${id}`, { method: 'DELETE' });
}

// ==================== Conversation API ====================

export async function listConversations(agentId: number): Promise<Conversation[]> {
  const res = await request<ApiResponse<Conversation[]>>(
    `/agents/${agentId}/conversations`,
  );
  return res.data;
}

export async function createConversation(
  agentId: number,
  title?: string,
): Promise<Conversation> {
  const res = await request<ApiResponse<Conversation>>(
    `/agents/${agentId}/conversations`,
    {
      method: 'POST',
      body: JSON.stringify({ title }),
    },
  );
  return res.data;
}

export async function getMessages(conversationId: number): Promise<Message[]> {
  const res = await request<ApiResponse<Message[]>>(
    `/conversations/${conversationId}/messages`,
  );
  return res.data;
}

export async function deleteConversation(conversationId: number): Promise<void> {
  await request(`/conversations/${conversationId}`, { method: 'DELETE' });
}

// ==================== Chat API (SSE) ====================

export function chatWithAgent(
  conversationId: number,
  message: string,
  onEvent: (event: string, data: string) => void,
  onError: (error: string) => void,
  onDone: () => void,
): AbortController {
  const controller = new AbortController();
  const token = getToken();

  fetch(`${BASE_URL}/conversations/${conversationId}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ message }),
    signal: controller.signal,
  })
    .then(async (response) => {
      if (!response.ok) {
        const err = await response.json().catch(() => ({ message: '请求失败' }));
        onError(err.message || '请求失败');
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        onError('无法读取响应流');
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        let currentEvent = '';
        for (const line of lines) {
          if (line.startsWith('event:')) {
            currentEvent = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            const data = line.slice(5).trim();
            if (data === '[DONE]') {
              onDone();
              return;
            }
            if (currentEvent === 'error') {
              try {
                const parsed = JSON.parse(data);
                onError(parsed.content || '未知错误');
              } catch {
                onError(data);
              }
              return;
            }
            if (currentEvent) {
              onEvent(currentEvent, data);
            }
          }
        }
      }
      onDone();
    })
    .catch((err) => {
      if (err.name !== 'AbortError') {
        onError(err.message || '网络错误');
      }
    });

  return controller;
}
