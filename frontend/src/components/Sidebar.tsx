import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { listAgents } from '../services/api';
import type { Agent } from '../types';
import {
  LayoutDashboard,
  Bot,
  PlusCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  User,
} from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);

  useEffect(() => {
    listAgents()
      .then(setAgents)
      .catch(() => {});
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside
      className={`flex flex-col bg-white border-r border-gray-200 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        {!collapsed && (
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">AI Agent</span>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3">
        <Link
          to="/"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
            location.pathname === '/'
              ? 'bg-primary-50 text-primary-700'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <LayoutDashboard size={20} />
          {!collapsed && <span className="font-medium">工作台</span>}
        </Link>

        {!collapsed && (
          <div className="mt-4 mb-2 px-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                我的Agent
              </span>
              <Link
                to="/agents/new"
                className="text-primary-600 hover:text-primary-700 transition-colors"
                title="创建Agent"
              >
                <PlusCircle size={16} />
              </Link>
            </div>
          </div>
        )}

        {agents.map((agent) => (
          <Link
            key={agent.id}
            to={`/agents/${agent.id}/chat`}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg mb-0.5 transition-colors ${
              location.pathname.includes(`/agents/${agent.id}`)
                ? 'bg-primary-50 text-primary-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Bot size={18} />
            {!collapsed && (
              <span className="truncate text-sm">{agent.name}</span>
            )}
          </Link>
        ))}
      </nav>

      {/* User section */}
      <div className="border-t border-gray-200 p-3">
        {!collapsed ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                <User size={16} className="text-gray-500" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
              title="退出登录"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="w-full p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors flex justify-center"
            title="退出登录"
          >
            <LogOut size={18} />
          </button>
        )}
      </div>
    </aside>
  );
}
