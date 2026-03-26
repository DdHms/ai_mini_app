import React, { useState, useEffect, useRef } from 'react';
import type { TelegramMessage } from './TelegramAPI';
import { TelegramAPI } from './TelegramAPI';
import { Send, Bot, AlertTriangle } from 'lucide-react';

interface ChatInterfaceProps {
  api: TelegramAPI;
  onLogout: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ api, onLogout }) => {
  const [messages, setMessages] = useState<TelegramMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [lastUpdateId, setLastUpdateId] = useState<number>(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const pollUpdates = async () => {
      try {
        const data = await api.getUpdates(lastUpdateId + 1);
        if (data.ok && data.result.length > 0) {
          const newMessages = data.result
            .filter((update: any) => update.message)
            .map((update: any) => update.message);
          
          if (newMessages.length > 0) {
            setMessages((prev) => [...prev, ...newMessages]);
            setLastUpdateId(data.result[data.result.length - 1].update_id);
          }
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    };

    const interval = setInterval(pollUpdates, 3000);
    return () => clearInterval(interval);
  }, [api, lastUpdateId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    // Find the last chat ID to reply to
    const lastMessage = [...messages].reverse().find(m => !m.from?.is_bot);
    const chatId = lastMessage?.chat.id;

    if (!chatId) {
      alert("No active chat to reply to. Send a message to your bot first!");
      return;
    }

    try {
      const result = await api.sendMessage(chatId, inputText);
      if (result.ok) {
        const sentMessage: TelegramMessage = result.result;
        // Mark it as bot message for UI
        if (sentMessage.from) sentMessage.from.is_bot = true;
        setMessages((prev) => [...prev, sentMessage]);
        setInputText('');
      }
    } catch (error) {
      console.error('Send error:', error);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[var(--tg-theme-bg-color)] text-[var(--tg-theme-text-color)]">
      {/* Header */}
      <header className="p-4 flex justify-between items-center border-b border-white/10 glassmorphism">
        <h1 className="text-xl font-semibold text-[var(--tg-theme-text-color)]">Bot Feed</h1>
        <button 
          onClick={onLogout}
          className="text-sm px-3 py-1 bg-red-500/20 text-red-400 rounded-full hover:bg-red-500/30 transition-colors"
        >
          Logout
        </button>
      </header>

      {/* Security Warning */}
      <div className="p-2 bg-yellow-500/10 border-b border-yellow-500/20 flex items-center gap-2 text-[10px] text-yellow-600">
        <AlertTriangle size={12} />
        <span>Warning: Use a dedicated Gateway Bot for security.</span>
      </div>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--tg-theme-bg-color)]">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-40 space-y-2">
            <Bot size={48} />
            <p>No messages yet.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div 
              key={`${msg.message_id}-${msg.date}`} 
              className={`flex ${msg.from?.is_bot ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] p-3 rounded-2xl shadow-sm ${
                msg.from?.is_bot 
                  ? 'bg-[var(--tg-theme-button-color)] text-[var(--tg-theme-button-text-color)] rounded-tr-none' 
                  : 'bg-[var(--tg-theme-secondary-bg-color)] text-[var(--tg-theme-text-color)] rounded-tl-none border border-white/5'
              }`}>
                {!msg.from?.is_bot && (
                  <div className="text-[10px] font-bold mb-1 opacity-70">
                    {msg.from?.first_name} {msg.from?.last_name || ''}
                  </div>
                )}
                <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
                <div className="text-[9px] text-right mt-1 opacity-50">
                  {new Date(msg.date * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Bar */}
      <footer className="p-4 glassmorphism border-t border-white/10">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-[var(--tg-theme-secondary-bg-color)] text-[var(--tg-theme-text-color)] border-none rounded-full px-4 py-2 focus:ring-2 focus:ring-[var(--tg-theme-button-color)] outline-none"
          />
          <button 
            type="submit"
            className="bg-[var(--tg-theme-button-color)] text-[var(--tg-theme-button-text-color)] p-2 rounded-full hover:opacity-90 transition-opacity"
          >
            <Send size={20} />
          </button>
        </form>
      </footer>

      <style>{`
        .glassmorphism {
          background: var(--tg-theme-bg-color);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }
      `}</style>
    </div>
  );
};
