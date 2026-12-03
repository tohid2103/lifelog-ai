const ICONS = { image: '🖼️', document: '📄', note: '📝', idea: '💡' };

export const formatDate = (d) =>
  new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });

export default function FileCard({ file, onOpen, onDelete }) {
  return (
    <div
      onClick={() => onOpen(file)}
      className="group cursor-pointer bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition flex flex-col"
    >
      <div className="h-40 bg-slate-100 flex items-center justify-center overflow-hidden">
        {file.category === 'image' && file.url ? (
          <img src={file.url} alt={file.title} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <span className="text-5xl">{ICONS[file.category]}</span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-900 truncate">{file.title}</h3>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(file); }}
            className="text-xs font-bold text-slate-900 hover:text-red-600 transition"
            title="Delete"
          >
            Delete
          </button>
        </div>

        <p className="text-xs text-slate-600 mt-1">{formatDate(file.createdAt)}</p>

        {(file.description || file.content) && (
          <p className="text-sm text-slate-700 mt-2 line-clamp-2">{file.description || file.content}</p>
        )}

        <div className="flex flex-wrap gap-1.5 mt-3">
          {(file.tags || []).slice(0, 4).map((t) => (
            <span key={t} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">{t}</span>
          ))}
        </div>

        {file.aiStatus === 'pending' && <p className="text-xs text-amber-700 mt-3">AI is analyzing...</p>}
        {file.aiStatus === 'failed' && <p className="text-xs text-red-700 mt-3">AI analysis failed</p>}
      </div>
    </div>
  );
}