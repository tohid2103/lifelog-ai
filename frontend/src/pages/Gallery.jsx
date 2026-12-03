import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api';
import FileCard from '../components/FileCard';
import FileViewer from '../components/FileViewer';

export default function Gallery({ category, title }) {
  const { refreshKey, bump } = useOutletContext();
  const [files, setFiles] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setLoading(true);
    const params = { limit: 60 };
    if (category) params.category = category;
    if (query) params.search = query;
    api.get('/files', { params })
      .then((res) => { setFiles(res.data.files); setTotal(res.data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, query, refreshKey]);

  // While AI is working, refresh every 8 seconds
  useEffect(() => {
    if (!files.some((f) => f.aiStatus === 'pending')) return;
    const t = setInterval(bump, 4000);
    return () => clearInterval(t);
  }, [files, bump]);

  const remove = async (file) => {
    if (!window.confirm(`Delete "${file.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/files/${file._id}`);
      setFiles((prev) => prev.filter((f) => f._id !== file._id));
      setTotal((n) => n - 1);
    } catch {
      alert('Could not delete the file. Please try again.');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
          <p className="text-slate-500 text-sm">{total} item{total === 1 ? '' : 's'}</p>
        </div>
        <input
          value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, tag or content..."
          className="w-full sm:w-80 px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {loading && files.length === 0 ? (
        <p className="text-slate-500">Loading...</p>
      ) : files.length === 0 ? (
        <div className="text-center py-20 bg-white border border-dashed border-slate-300 rounded-xl">
          <p className="text-slate-700 font-medium">
            {query ? 'No results found' : `No ${title.toLowerCase()} yet`}
          </p>
          <p className="text-slate-500 text-sm mt-1">
            {query ? 'Try a different keyword.' : 'Use the Upload or New note button to add one.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {files.map((f) => (
            <FileCard key={f._id} file={f} onOpen={setSelected} onDelete={remove} />
          ))}
        </div>
      )}

      {selected && <FileViewer file={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}