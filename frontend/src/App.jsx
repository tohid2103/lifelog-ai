import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Gallery from './pages/Gallery';
import Layout from './components/Layout';

const Blank = () => <div className="min-h-screen bg-slate-50" />;

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Blank />;
  return user ? children : <Navigate to="/login" replace />;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Blank />;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Protected><Layout /></Protected>}>
            <Route index element={<Gallery key="all" title="All files" />} />
            <Route path="images" element={<Gallery key="image" category="image" title="Images" />} />
            <Route path="documents" element={<Gallery key="document" category="document" title="Documents" />} />
            <Route path="notes" element={<Gallery key="note" category="note" title="Notes" />} />
            <Route path="ideas" element={<Gallery key="idea" category="idea" title="Ideas" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}