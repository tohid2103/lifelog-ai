import { useCallback, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UploadModal from './UploadModal';
import NoteModal from './NoteModal';
import ChatPanel from './ChatPanel';

const links = [
  { to: '/', label: 'All files', end: true },
  { to: '/images', label: 'Images' },
  { to: '/documents', label: 'Documents' },
  { to: '/notes', label: 'Notes' },
  { to: '/ideas', label: 'Ideas' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [modal, setModal] = useState(null); // 'upload' | 'note' | null
  const [refreshKey, setRefreshKey] = useState(0);
  const bump = useCallback(() => setRefreshKey((k) => k + 1), []);

  const initial = (user?.name || '?').charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <aside className="w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col p-4 h-screen sticky top-0">
        <h1 className="text-xl font-bold mb-6 px-2 text-slate-900">
          LifeLog <span className="text-indigo-600">AI</span>
        </h1>

        <button
          onClick={() => setModal('upload')}
          className="w-full py-2.5 mb-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm transition"
        >
          + Upload
        </button>
        <button
          onClick={() => setModal('note')}
          className="w-full py-2.5 mb-6 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition"
        >
          + New note
        </button>

        <nav className="flex-1 space-y-1">
          {links.map((l) => (
            <NavLink
              key={l.to} to={l.to} end={l.end}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 pt-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-semibold">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
        <button onClick={logout} className="text-sm font-bold text-slate-900 hover:text-red-600">Sign out</button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-8 overflow-y-auto">
        <Outlet context={{ refreshKey, bump }} />
      </main>

      <ChatPanel />

      {modal === 'upload' && <UploadModal onClose={() => setModal(null)} onDone={bump} />}
      {modal === 'note' && <NoteModal onClose={() => setModal(null)} onDone={bump} />}
    </div>
  );
}