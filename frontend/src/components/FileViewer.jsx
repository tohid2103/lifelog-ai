import { useEffect, useState } from 'react';
import api from '../api';
import { formatDate } from './FileCard';

export default function FileViewer({ file, onClose }) {
  const [full, setFull] = useState(file);

  useEffect(() => {
    api.get(`/files/${file._id}`).then((r) => setFull(r.data.file)).catch(() => {});
  }, [file._id]);

  const isPdf = full.mimeType === 'application/pdf';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-slate-900 truncate">{full.title}</h2>
            <p className="text-sm text-slate-500 capitalize">
              {full.category} · Saved {formatDate(full.createdAt)}
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-2xl leading-none">×</button>
        </div>

        {full.category === 'image' && full.url && (
          <img src={full.url} alt={full.title} className="w-full max-h-96 object-contain rounded-lg bg-slate-100 mb-4" />
        )}

        {full.url && (
          <div className="flex gap-3 mb-5">
            <a href={full.url} target="_blank" rel="noreferrer"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium">
              {isPdf ? 'Open PDF' : 'Open original'}
            </a>
            <a href={full.url.replace('/upload/', '/upload/fl_attachment/')}
              className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium">
              Download
            </a>
          </div>
        )}

        {full.content && (
          <section className="mb-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-1">Content</h3>
            <p className="text-slate-700 whitespace-pre-wrap">{full.content}</p>
          </section>
        )}

        {full.description && (
          <section className="mb-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-1">AI description</h3>
            <p className="text-slate-600">{full.description}</p>
          </section>
        )}

        {full.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {full.tags.map((t) => (
              <span key={t} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">{t}</span>
            ))}
          </div>
        )}

        {full.extractedText && (
          <section>
            <h3 className="text-sm font-semibold text-slate-700 mb-1">Extracted text</h3>
            <p className="text-sm text-slate-600 whitespace-pre-wrap bg-slate-50 border border-slate-200 rounded-lg p-3 max-h-48 overflow-y-auto">
              {full.extractedText}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}