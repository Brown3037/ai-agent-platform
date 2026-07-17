import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getAgent,
  getMessages,
  listConversations,
  createConversation,
  deleteConversation,
  chatWithAgent,
} from '../services/api';
import type { Agent, Conversation, Message } from '../types';
import ChatMessage from '../components/ChatMessage';
import toast from 'react-hot-toast';
import {
  Send,
  PlusCircle,
  Trash2,
  MessageSquare,
  Bot,
  Loader2,
  ArrowLeft,
  StopCircle,
  Wrench,
} from 'lucide-react';

export default function AgentChat() {
  const { agentId, conversationId } = useParams<{
    agentId: string;
    conversationId?: string;
  }>();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [agent, setAgent] = useState<Agent | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConvId, setCurrentConvId] = useState<number | null>(
    conversationId ? parseInt(conversationId) : null,
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [streamContent, setStreamContent] = useState('');
  const [toolCalls, setToolCalls] = useState<
    { name: string; result: string }[]
  >([]);
  const [loading, setLoading] = useState(true);

  // Load agent info
  useEffect(() => {
    if (!agentId) return;
    getAgent(parseInt(agentId))
      .then(setAgent)
      .catch(() => navigate('/'));
  }, [agentId, navigate]);

  // Load conversations
  const loadConversations = useCallback(async () => {
    if (!agentId) return;
    try {
      const convs = await listConversations(parseInt(agentId));
      setConversations(convs);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [agentId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Load messages for current conversation
  useEffect(() => {
    if (!currentConvId) {
      setMessages([]);
      return;
    }
    getMessages(currentConvId)
      .then(setMessages)
      .catch(() => setMessages([]));
  }, [currentConvId]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamContent, toolCalls]);

  // Handle new conversation
  const handleNewConversation = async () => {
    if (!agentId) return;
    try {
      const conv = await createConversation(parseInt(agentId));
      setConversations((prev) => [conv, ...prev]);
      setCurrentConvId(conv.id);
      setMessages([]);
      setStreamContent('');
      setToolCalls([]);
    } catch (err: any) {
      toast.error(err.message || '创建失败');
    }
  };

  // Handle send message
  const handleSend = async () => {
    if (!input.trim() || streaming || !currentConvId) return;
    const userMessage = input.trim();
    setInput('');
    setStreamContent('');
    setToolCalls([]);
    setStreaming(true);

    // Add user message locally
    const tempUserMsg: Message = {
      id: Date.now(),
      role: 'user',
      content: userMessage,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    let fullContent = '';
    const currentToolCalls: { name: string; result: string }[] = [];

    abortRef.current = chatWithAgent(
      currentConvId,
      userMessage,
      // onEvent
      (event, data) => {
        switch (event) {
          case 'token':
            fullContent += data;
            setStreamContent(fullContent);
            break;
          case 'tool_call':
            try {
              const calls = JSON.parse(data);
              if (Array.isArray(calls)) {
                calls.forEach((tc: any) => {
                  currentToolCalls.push({
                    name: tc.function?.name || 'unknown',
                    result: '执行中...',
                  });
                });
                setToolCalls([...currentToolCalls]);
              }
            } catch {
              // ignore
            }
            break;
          case 'tool_result':
            try {
              const result = JSON.parse(data);
              const idx = currentToolCalls.findIndex(
                (t) => t.name === result.name,
              );
              if (idx >= 0) {
                currentToolCalls[idx].result = result.result;
                setToolCalls([...currentToolCalls]);
              }
            } catch {
              // ignore
            }
            break;
          case 'done':
            // handled in onDone
            break;
        }
      },
      // onError
      (error) => {
        toast.error(error);
        setStreaming(false);
        // Reload messages to get saved state
        if (currentConvId) {
          getMessages(currentConvId).then(setMessages);
        }
      },
      // onDone
      () => {
        setStreaming(false);
        setStreamContent('');
        setToolCalls([]);
        // Reload messages and conversations
        if (currentConvId) {
          getMessages(currentConvId).then(setMessages);
          loadConversations();
        }
      },
    );
  };

  // Handle stop streaming
  const handleStop = () => {
    abortRef.current?.abort();
    setStreaming(false);
    setStreamContent('');
  };

  // Handle delete conversation
  const handleDeleteConv = async (convId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('确定删除此对话吗？')) return;
    try {
      await deleteConversation(convId);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (currentConvId === convId) {
        setCurrentConvId(null);
        setMessages([]);
      }
      toast.success('删除成功');
    } catch (err: any) {
      toast.error(err.message || '删除失败');
    }
  };

  // Handle keyboard shortcut
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!agent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Conversation sidebar */}
      <div className="w-64 border-r border-gray-200 bg-white flex flex-col flex-shrink-0">
        <div className="p-3 border-b border-gray-200">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-3"
          >
            <ArrowLeft size={16} />
            <span className="text-sm">返回</span>
          </button>
          <div className="flex items-center gap-2 mb-2">
            <Bot size={18} className="text-primary-600" />
            <h3 className="font-semibold text-gray-900 truncate">
              {agent.name}
            </h3>
          </div>
          <button
            onClick={handleNewConversation}
            className="btn-primary w-full gap-1.5 text-sm py-2"
          >
            <PlusCircle size={14} />
            新对话
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              加载中...
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              暂无对话
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setCurrentConvId(conv.id)}
                className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer mb-0.5 transition-colors group ${
                  currentConvId === conv.id
                    ? 'bg-primary-50 text-primary-700'
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquare size={14} className="flex-shrink-0" />
                  <span className="text-sm truncate">{conv.title}</span>
                </div>
                <button
                  onClick={(e) => handleDeleteConv(conv.id, e)}
                  className="p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {messages.length === 0 && !streaming ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <Bot size={48} className="mb-4 text-gray-300" />
              <p className="text-lg font-medium text-gray-500 mb-2">
                {agent.name}
              </p>
              <p className="text-sm">
                {agent.description || '开始与您的AI助手对话吧'}
              </p>
              {agent.tools && agent.tools.length > 0 && (
                <div className="flex items-center gap-2 mt-4 text-xs text-gray-400">
                  <Wrench size={14} />
                  已启用工具：
                  {agent.tools.join(', ')}
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-3xl mx-auto">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}

              {/* Tool calls display */}
              {toolCalls.map((tc, i) => (
                <div
                  key={i}
                  className="flex gap-3 py-2 animate-pulse"
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                    <Wrench size={16} />
                  </div>
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl rounded-tl-md px-4 py-2.5 text-sm">
                    <p className="font-medium text-amber-700 text-xs mb-1">
                      🔧 {tc.name}
                    </p>
                    <p className="text-amber-800 whitespace-pre-wrap">
                      {tc.result}
                    </p>
                  </div>
                </div>
              ))}

              {/* Streaming content */}
              {streamContent && (
                <div className="flex gap-3 py-4">
                  <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center flex-shrink-0">
                    <Bot size={16} />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-md px-4 py-3 max-w-[80%]">
                    <div className="markdown-body text-sm leading-relaxed">
                      {streamContent}
                    </div>
                    <span className="inline-block w-2 h-4 bg-primary-600 animate-pulse ml-0.5" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input area */}
        <div className="border-t border-gray-200 bg-white p-4">
          <div className="max-w-3xl mx-auto">
            {!currentConvId ? (
              <div className="text-center py-3 text-gray-400 text-sm">
                请选择或创建一个对话开始聊天
              </div>
            ) : (
              <div className="flex items-end gap-3">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="输入消息... (Enter发送，Shift+Enter换行)"
                  className="flex-1 input-field resize-none min-h-[44px] max-h-[120px]"
                  rows={1}
                  disabled={streaming}
                />
                {streaming ? (
                  <button
                    onClick={handleStop}
                    className="btn-danger gap-1.5 py-2.5 px-4"
                  >
                    <StopCircle size={16} />
                    停止
                  </button>
                ) : (
                  <button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="btn-primary gap-1.5 py-2.5 px-4"
                  >
                    <Send size={16} />
                    发送
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
