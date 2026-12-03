import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to connect to the server');
    } finally {
      setBusy(false);
    }
  };

  const input =
    'w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your memory."
      footer={<>Don't have an account? <Link to="/signup" className="text-indigo-600 font-medium hover:underline">Create one</Link></>}
    >
      <form onSubmit={submit}>
        {error && <p className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-4">{error}</p>}

        <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
        <input
          type="email" required placeholder="you@example.com" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className={input + ' mb-4'}
        />

        <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
        <div className="mb-6">
          <PasswordInput
            placeholder="Enter your password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className={input}
          />
        </div>

        <button
          disabled={busy}
          className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold shadow-sm transition"
        >
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  );
}