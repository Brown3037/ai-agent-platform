import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAgent } from '../services/api';
import { AVAILABLE_TOOLS, AVAILABLE_MODELS } from '../types';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Bot } from 'lucide-react';

export default function AgentCreate() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    systemPrompt: '你是一个有用的AI助手。请用中文回答用户的问题。',
    model: 'gpt-4o-mini',
    temperature: 0.7,
    maxTokens: 4096,
    tools: [] as string[],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('请输入Agent名称');
      return;
    }
    setSaving(true);
    try {
      await createAgent(form);
      toast.success('创建成功！');
      navigate('/');
    } catch (err: any) {
      toast.error(err.message || '创建失败');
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

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate('/')}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">创建Agent</h1>
          <p className="text-gray-500 text-sm mt-1">
            配置您的个性化AI助手
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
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
              placeholder="例如：代码助手、客服机器人"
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
              placeholder="描述这个Agent的功能和用途"
              maxLength={2000}
              rows={3}
            />
          </div>
        </div>

        {/* Model Config */}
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
                    {m.name} - {m.description}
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
              <div className="flex justify-between text-xs text-gray-400">
                <span>精确 (0)</span>
                <span>创意 (2)</span>
              </div>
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
                step={100}
              />
            </div>
          </div>
        </div>

        {/* System Prompt */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">系统提示词</h2>
          <textarea
            value={form.systemPrompt}
            onChange={(e) => setForm({ ...form, systemPrompt: e.target.value })}
            className="input-field min-h-[120px] resize-y font-mono text-sm"
            placeholder="定义Agent的角色、能力和行为规则..."
            maxLength={5000}
            rows={5}
          />
        </div>

        {/* Tools */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">工具配置</h2>
          <p className="text-sm text-gray-500">
            选择Agent可以使用的工具。Agent会在需要时自动调用这些工具。
          </p>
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
                  <p className="font-medium text-gray-900 text-sm">
                    {tool.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {tool.description}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary gap-2"
          >
            <Save size={18} />
            {saving ? '创建中...' : '创建Agent'}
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
