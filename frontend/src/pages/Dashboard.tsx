import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listAgents, deleteAgent } from '../services/api';
import type { Agent } from '../types';
import toast from 'react-hot-toast';
import {
  Bot,
  PlusCircle,
  Trash2,
  Edit3,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

export default function Dashboard() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      const data = await listAgents();
      setAgents(data);
    } catch (err: any) {
      toast.error(err.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`确定删除 "${name}" 吗？此操作不可恢复！`)) return;
    try {
      await deleteAgent(id);
      setAgents((prev) => prev.filter((a) => a.id !== id));
      toast.success('删除成功');
    } catch (err: any) {
      toast.error(err.message || '删除失败');
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">工作台</h1>
          <p className="text-gray-500 mt-1">管理和使用您的AI Agent</p>
        </div>
        <Link to="/agents/new" className="btn-primary gap-2">
          <PlusCircle size={18} />
          创建Agent
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
            <Bot className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{agents.length}</p>
            <p className="text-sm text-gray-500">Agent总数</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {agents.filter((a) => a.enabled).length}
            </p>
            <p className="text-sm text-gray-500">已启用</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {agents.reduce((sum, a) => sum + (a.tools?.length || 0), 0)}
            </p>
            <p className="text-sm text-gray-500">工具总数</p>
          </div>
        </div>
      </div>

      {/* Agent Grid */}
      {loading ? (
        <div className="text-center py-20">
          <div className="dot-flashing text-primary-600 text-2xl mb-4 inline-flex">
            <span /><span /><span />
          </div>
          <p className="text-gray-500">加载中...</p>
        </div>
      ) : agents.length === 0 ? (
        <div className="text-center py-20">
          <Bot className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-600 mb-2">还没有Agent</h3>
          <p className="text-gray-400 mb-6">创建您的第一个AI Agent开始使用吧</p>
          <Link to="/agents/new" className="btn-primary gap-2 inline-flex">
            <PlusCircle size={18} />
            创建Agent
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="card group hover:border-primary-300 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                    <Bot className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{agent.name}</h3>
                    <p className="text-xs text-gray-400">{agent.model}</p>
                  </div>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    agent.enabled
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {agent.enabled ? '启用' : '禁用'}
                </span>
              </div>

              {agent.description && (
                <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                  {agent.description}
                </p>
              )}

              {agent.tools && agent.tools.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {agent.tools.map((tool) => (
                    <span
                      key={tool}
                      className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                <Link
                  to={`/agents/${agent.id}/chat`}
                  className="btn-primary flex-1 gap-1.5 text-sm py-2"
                >
                  <MessageSquare size={14} />
                  对话
                </Link>
                <Link
                  to={`/agents/${agent.id}/edit`}
                  className="btn-secondary p-2"
                  title="编辑"
                >
                  <Edit3 size={14} />
                </Link>
                <button
                  onClick={() => handleDelete(agent.id, agent.name)}
                  className="btn-secondary p-2 text-red-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                  title="删除"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
