import { useState } from 'react';
import api from '../api';

export default function NoteModal({ onClose, onDone }) {
  const [form, setForm] = useState({ title: '', content: '', category: 'note', tags: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    if (!form.content.trim()) return setError('Please write something first.');
    setBusy(true);
    setError('');
    try {
      await api.post('/files/note', form);
      onDone();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const input =
    'w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
      <div className="w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-slate-900">New {form.category === 'idea' ? 'idea' : 'note'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-2xl leading-none">×</button>
        </div>

        <div className="flex gap-2 mb-4">
          {['note', 'idea'].map((c) => (
            <button
              key={c}
              onClick={() => setForm({ ...form, category: c })}
              className={`px-4 py-1.5 rounded-full text-sm capitalize transition ${
                form.category === c ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <input
          value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Title (optional)" className={input + ' mb-3'}
        />
        <textarea
          rows={7} value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          placeholder={form.category === 'idea' ? 'Describe your idea...' : 'Write your note...'}
          className={input + ' mb-3 resize-none'}
        />
        <input
          value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
          placeholder="Tags (comma separated, optional)" className={input}
        />

        {error && <p className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mt-4">{error}</p>}

        <div className="flex justify-end gap-3 mt-5">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700">
            Cancel
          </button>
          <button
            onClick={save} disabled={busy}
            className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold"
          >
            {busy ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}