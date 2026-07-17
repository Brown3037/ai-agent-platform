// ============================================================
// AI Agent Platform - Type Definitions
// ============================================================

export interface User {
  id: number;
  email: string;
  name: string;
  avatar: string | null;
  role: string;
  createdAt: string;
}

export interface Agent {
  id: number;
  name: string;
  description: string;
  systemPrompt: string;
  model: string;
  temperature: number;
  maxTokens: number;
  tools: string[];
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: number;
  agentId: number;
  agentName: string;
  title: string;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: number;
  role: 'user' | 'assistant' | 'tool' | 'system';
  content: string;
  toolCalls?: ToolCall[];
  toolName?: string;
  createdAt: string;
}

export interface ToolCall {
  id: string;
  type: string;
  function: {
    name: string;
    arguments: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Available tools
export const AVAILABLE_TOOLS = [
  { id: 'calculator', name: '计算器', description: '执行数学计算和表达式求值' },
  { id: 'get_current_time', name: '日期时间', description: '获取当前日期和时间信息' },
  { id: 'get_weather', name: '天气查询', description: '查询指定城市的天气信息' },
  { id: 'web_search', name: '网页搜索', description: '在互联网上搜索信息' },
];

// Available models
export const AVAILABLE_MODELS = [
  { id: 'gpt-4o', name: 'GPT-4o', description: '最强大的模型，适合复杂任务' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', description: '快速且经济实惠的模型' },
  { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', description: '高性能模型' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', description: '经典快速模型' },
];

// SSE Event types
export interface SSETokenEvent {
  type: 'token';
  content: string;
}

export interface SSEToolCallEvent {
  type: 'tool_call';
  content: string; // JSON string of tool calls
}

export interface SSEToolResultEvent {
  type: 'tool_result';
  content: string; // JSON of {name, result}
}

export interface SSEErrorEvent {
  type: 'error';
  content: string;
}

export type SSEEvent = SSETokenEvent | SSEToolCallEvent | SSEToolResultEvent | SSEErrorEvent;
