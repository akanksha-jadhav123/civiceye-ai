import { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, MessageSquare } from 'lucide-react';
import { apiChat } from '../api/client';

interface Message {
  role: 'user' | 'bot';
  text: string;
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', text: 'Hi there! I am your AI Civic Assistant. Ask me for "City Statistics", "How to report", or "My complaint status".' }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      const reply = await apiChat(userMsg);
      setMessages((prev) => [...prev, { role: 'bot', text: reply }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'bot', text: 'Oops! I lost my connection to the server. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-80 sm:w-96 mb-4 overflow-hidden animate-fade-in flex flex-col" style={{ height: '520px' }}>
          
          {/* Header with Custom AI Logo */}
          <div className="bg-[#0B1120] p-5 flex justify-between items-center text-white relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/30 rounded-full mix-blend-screen filter blur-2xl"></div>
            
            <div className="flex items-center gap-3 relative z-10">
              {/* UNIQUE BOT LOGO */}
              <div className="relative flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/50">
                <Sparkles size={20} className="text-white absolute animate-ping opacity-50" />
                <Sparkles size={20} className="text-white relative z-10" />
              </div>
              <div>
                <span className="font-bold text-lg tracking-wide">Civic AI</span>
                <p className="text-[10px] text-blue-300 uppercase tracking-widest">Online</p>
              </div>
            </div>
            
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-2 rounded-full transition relative z-10">
              <X size={20} />
            </button>
          </div>

          {/* Chat Area */}
          <div className="flex-1 p-4 overflow-y-auto bg-slate-50 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none shadow-md' 
                    : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 text-slate-500 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm flex gap-1 items-center">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about city issues..."
              className="flex-1 bg-slate-100 border-none rounded-full px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            />
            <button 
              type="submit" 
              disabled={loading || !input.trim()}
              className="bg-blue-600 text-white p-2.5 rounded-full hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-md"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      {/* FLOATING TRIGGER BUTTON WITH UNIQUE LOGO */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-4 rounded-full shadow-xl hover:scale-105 transition-all flex items-center justify-center"
      >
        <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-20"></div>
        {isOpen ? <X size={24} /> : <MessageSquare size={24} className="group-hover:rotate-12 transition-transform" />}
      </button>
    </div>
  );
}