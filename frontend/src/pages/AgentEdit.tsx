import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getAgent, updateAgent } from '../services/api';
import { AVAILABLE_TOOLS, AVAILABLE_MODELS } from '../types';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Bot, Loader2 } from 'lucide-react';

export default function AgentEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    systemPrompt: '',
    model: 'gpt-4o-mini',
    temperature: 0.7,
    maxTokens: 4096,
    tools: [] as string[],
  });

  useEffect(() => {
    if (!id) return;
    getAgent(parseInt(id))
      .then((agent) => {
        setForm({
          name: agent.name,
          description: agent.description || '',
          systemPrompt: agent.systemPrompt || '',
          model: agent.model,
          temperature: agent.temperature,
          maxTokens: agent.maxTokens,
          tools: agent.tools || [],
        });
      })
      .catch((err) => {
        toast.error(err.message || '加载失败');
        navigate('/');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    if (!form.name.trim()) {
      toast.error('请输入Agent名称');
      return;
    }
    setSaving(true);
    try {
      await updateAgent(parseInt(id), form);
      toast.success('更新成功！');
      navigate('/');
    } catch (err: any) {
      toast.error(err.message || '更新失败');
    } finally {
      setSaving(false);
    }
  };

  const toggleTool = (toolId: string) => {
    setForm((prev) => ({
      ...prev,
      tools: prev.tools.includes(toolId)
        ? prev.tools.filter((t) => t !== toolId)
        : [...prev.tools, toolId],
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate('/')}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">编辑Agent</h1>
          <p className="text-gray-500 text-sm mt-1">修改Agent的配置</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <Bot size={18} className="text-primary-600" />
            基本信息
          </h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              名称 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              maxLength={200}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              描述
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field min-h-[80px] resize-y"
              maxLength={2000}
              rows={3}
            />
          </div>
        </div>

        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">模型配置</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                模型
              </label>
              <select
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                className="input-field"
              >
                {AVAILABLE_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Temperature: {form.temperature}
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={form.temperature}
                onChange={(e) =>
                  setForm({ ...form, temperature: parseFloat(e.target.value) })
                }
                className="w-full accent-primary-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Max Tokens
              </label>
              <input
                type="number"
                value={form.maxTokens}
                onChange={(e) =>
                  setForm({ ...form, maxTokens: parseInt(e.target.value) || 4096 })
                }
                className="input-field"
                min={100}
                max={128000}
              />
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">系统提示词</h2>
          <textarea
            value={form.systemPrompt}
            onChange={(e) => setForm({ ...form, systemPrompt: e.target.value })}
            className="input-field min-h-[120px] resize-y font-mono text-sm"
            maxLength={5000}
            rows={5}
          />
        </div>

        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">工具配置</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {AVAILABLE_TOOLS.map((tool) => (
              <label
                key={tool.id}
                className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                  form.tools.includes(tool.id)
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={form.tools.includes(tool.id)}
                  onChange={() => toggleTool(tool.id)}
                  className="mt-0.5 accent-primary-600"
                />
                <div>
                  <p className="font-medium text-gray-900 text-sm">{tool.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{tool.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary gap-2">
            <Save size={18} />
            {saving ? '保存中...' : '保存修改'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-secondary"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
}
