import { useRef, useState } from 'react';
import api from '../api';

const ALLOWED = [
  'image/jpeg', 'image/png', 'image/webp', 'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];
const MAX_MB = 10;

const formatSize = (b) =>
  b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;

export default function UploadModal({ onClose, onDone }) {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [tags, setTags] = useState('');
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const addFiles = (list) => {
    setError('');
    const valid = [];
    for (const f of Array.from(list)) {
      if (!ALLOWED.includes(f.type)) {
        setError(`"${f.name}" is not supported. Use JPG, PNG, WEBP, PDF, DOCX or TXT.`);
        continue;
      }
      if (f.size > MAX_MB * 1024 * 1024) {
        setError(`"${f.name}" is larger than ${MAX_MB} MB.`);
        continue;
      }
      valid.push(f);
    }
    setFiles((prev) => [...prev, ...valid]);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const removeFile = (i) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const upload = async () => {
    if (!files.length) return setError('Please select at least one file.');
    setBusy(true);
    setError('');
    try {
      for (const f of files) {
        const fd = new FormData();
        fd.append('file', f);
        if (tags.trim()) fd.append('tags', tags);
        await api.post('/files/upload', fd);
      }
      onDone();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
      <div className="w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-slate-900">Upload files</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-2xl leading-none">×</button>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current.click()}
          className={`cursor-pointer border-2 border-dashed rounded-xl p-8 text-center transition ${
            dragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400 bg-slate-50'
          }`}
        >
          <p className="text-slate-800 font-medium">Drag and drop files here</p>
          <p className="text-slate-500 text-sm mt-1">or click to browse</p>
          <p className="text-slate-400 text-xs mt-3">JPG, PNG, WEBP, PDF, DOCX, TXT · up to {MAX_MB} MB each</p>
          <input
            ref={inputRef} type="file" multiple hidden
            accept=".jpg,.jpeg,.png,.webp,.pdf,.docx,.txt"
            onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
          />
        </div>

        {files.length > 0 && (
          <ul className="mt-4 space-y-2 max-h-40 overflow-y-auto">
            {files.map((f, i) => (
              <li key={i} className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <span className="text-sm text-slate-800 truncate mr-3">{f.name}</span>
                <span className="text-xs text-slate-500 shrink-0 mr-3">{formatSize(f.size)}</span>
                <button onClick={() => removeFile(i)} className="text-slate-400 hover:text-red-600">×</button>
              </li>
            ))}
          </ul>
        )}

        <label className="block text-sm font-medium text-slate-700 mt-4 mb-1.5">Tags (optional)</label>
        <input
          value={tags} onChange={(e) => setTags(e.target.value)}
          placeholder="e.g. python, exam, notes"
          className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
        <p className="text-xs text-slate-400 mt-1">AI will also add tags automatically.</p>

        {error && <p className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mt-4">{error}</p>}

        <div className="flex justify-end gap-3 mt-5">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700">
            Cancel
          </button>
          <button
            onClick={upload} disabled={busy}
            className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold"
          >
            {busy ? 'Uploading...' : `Upload${files.length ? ` (${files.length})` : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
}