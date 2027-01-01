import React, { useState, useRef, useEffect } from 'react';
import { api } from '../services/api';
import { Sparkles, X, Send, Bot, User, Loader2, MessageSquare } from 'lucide-react';

const QUICK_PROMPTS = [
  'Which corridors need urgent repair today?',
  'Estimate PWD SOR cost for a 2.5 sq.m deep pothole',
  'How does sensor fusion prevent false positives?',
];

export const MitraAIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Namaste! I am Mitra AI. Ask me about urgent road hazards, PWD Schedule of Rates (SOR) budgets, sensor fusion diagnostics, or predictive maintenance.',
      provider: 'Mitra AI',
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendMessage = async (text) => {
    const query = (text ?? input).trim();
    if (!query || loading) return;

    const userMsg = { role: 'user', content: query };
    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    setInput('');
    setLoading(true);

    try {
      const res = await api.chatWithMitraAI(query, nextMsgs);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.reply,
          provider: res.provider || 'Mitra AI',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach Mitra AI server right now. Please verify the backend is running.',
          provider: 'System',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-full bg-gradient-to-r from-gov-800 via-blue-700 to-indigo-800 text-white font-bold text-xs shadow-2xl shadow-blue-900/40 hover:scale-105 transition-transform flex items-center gap-2 border border-blue-400/30"
          title="Open Mitra AI Road Assistant"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Mitra AI Assistant</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 w-[360px] max-w-[calc(100vw-2rem)] h-[500px] max-h-[80vh] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-in fade-in">
          <div className="px-4 py-3.5 bg-gradient-to-r from-slate-900 via-gov-900 to-indigo-950 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
                <Bot className="w-4 h-4 text-blue-300" />
              </div>
              <div>
                <h4 className="font-bold text-xs">Mitra AI Road Assistant</h4>
                <p className="text-[10px] text-blue-300">Live Telemetry & PWD SOR Copilot</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-white/10 text-slate-300">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50 text-xs">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-xs ${
                    m.role === 'user'
                      ? 'bg-gov-800 text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1 text-[10px] opacity-75 font-bold">
                    {m.role === 'user' ? <User className="w-3 h-3" /> : <MessageSquare className="w-3 h-3 text-blue-600" />}
                    <span>{m.role === 'user' ? 'You' : m.provider || 'Mitra AI'}</span>
                  </div>
                  <p className="whitespace-pre-wrap">{m.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 flex items-center gap-2 text-slate-500">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                className="text-[10px] px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold border border-blue-200 transition-colors"
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about road risk, SOR cost, or AI..."
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-gov-600"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-gov-800 hover:bg-gov-900 disabled:opacity-40 text-white transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
