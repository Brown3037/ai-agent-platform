import ReactMarkdown from 'react-markdown';
import type { Message } from '../types';
import { Bot, User, Wrench } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const isTool = message.role === 'tool';
  const isAssistant = message.role === 'assistant';

  return (
    <div className={`flex gap-3 py-4 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
            isTool
              ? 'bg-amber-100 text-amber-600'
              : 'bg-primary-100 text-primary-600'
          }`}
        >
          {isTool ? <Wrench size={16} /> : <Bot size={16} />}
        </div>
      )}

      <div
        className={`max-w-[80%] ${
          isUser
            ? 'bg-primary-600 text-white rounded-2xl rounded-tr-md px-4 py-2.5'
            : isTool
            ? 'bg-amber-50 border border-amber-200 rounded-2xl rounded-tl-md px-4 py-2.5'
            : 'bg-white border border-gray-200 rounded-2xl rounded-tl-md px-4 py-3'
        }`}
      >
        {isUser ? (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
        ) : isTool ? (
          <div>
            <p className="text-xs font-medium text-amber-700 mb-1">
              🔧 {message.toolName}
            </p>
            <p className="text-sm text-amber-800 leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
          </div>
        ) : (
          <div className="markdown-body text-sm leading-relaxed">
            <ReactMarkdown>{message.content || ''}</ReactMarkdown>
          </div>
        )}
      </div>

      {isUser && (
        <div className="w-8 h-8 bg-gray-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <User size={16} className="text-white" />
        </div>
      )}
    </div>
  );
}
