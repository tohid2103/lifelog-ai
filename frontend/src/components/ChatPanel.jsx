import { useEffect, useRef, useState } from 'react';
import api from '../api';
import { formatDate } from './FileCard';

export default function ChatPanel() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! Ask me to find any saved file, explain it, answer a question from it, or make a quiz.',
      files: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy]);

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;

    const history = messages.slice(1).map((m) => ({ role: m.role, text: m.text }));
    setMessages((m) => [...m, { role: 'user', text, files: [] }]);
    setInput('');
    setBusy(true);

    try {
      const res = await api.post('/chat', { message: text, history });
      setMessages((m) => [...m, { role: 'assistant', text: res.data.reply, files: res.data.files || [] }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: err.response?.data?.message || 'Something went wrong. Please try again.',
          files: [],
          error: true,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="w-96 shrink-0 bg-white border-l border-slate-200 flex flex-col h-screen sticky top-0">
      <div className="px-5 py-4 border-b border-slate-200">
        <h2 className="font-semibold text-slate-900">AI Assistant</h2>
        <p className="text-xs text-slate-500">Search and understand your saved files</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
            <div className="max-w-[90%]">
              <div
                className={`rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : m.error
                    ? 'bg-red-50 border border-red-200 text-red-700'
                    : 'bg-white border border-slate-200 text-slate-800'
                }`}
              >
                {m.text}
              </div>

              {m.files?.length > 0 && (
                <div className="mt-2 space-y-2">
                  {m.files.map((f) => (
                    <a
                      key={f._id} href={f.url || undefined} target="_blank" rel="noreferrer"
                      className="flex gap-3 bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm rounded-xl p-2 transition"
                    >
                      {f.category === 'image' && f.url ? (
                        <img src={f.url} alt={f.title} className="w-16 h-16 rounded-lg object-cover shrink-0" />
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-slate-100 flex items-center justify-center text-2xl shrink-0">
                          {f.category === 'note' ? '📝' : f.category === 'idea' ? '💡' : '📄'}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{f.title}</p>
                        <p className="text-xs text-slate-500 capitalize">{f.category}</p>
                        <p className="text-xs text-slate-400">{formatDate(f.createdAt)}</p>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {busy && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 text-slate-500 rounded-2xl px-4 py-2.5 text-sm">Thinking...</div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="p-4 border-t border-slate-200 bg-white flex gap-2">
        <input
          value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your files..."
          className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
        <button
          disabled={busy || !input.trim()}
          className="px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium"
        >
          Send
        </button>
      </form>
    </aside>
  );
}