import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { User, ShieldCheck, Mail, Lock, ShieldAlert, KeyRound } from 'lucide-react';
import Logo from '../components/Logo';

export default function RegisterPage() {
  const { register } = useAuth();
  const nav = useNavigate();
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'CITIZEN' | 'WORKER'>('CITIZEN'); // Default
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const user = await register({ email, password, full_name: fullName, role });
      if (user.role === 'WORKER') nav('/worker', { replace: true });
      else nav('/citizen', { replace: true });
    } catch (err: any) {
      const details = err?.response?.data?.details;
      setError(details ? Object.values(details).flat().join(', ') : (err?.response?.data?.error ?? 'Registration failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      <div className="w-full max-w-lg mx-auto my-auto p-6">
        
        <div className="flex justify-center mb-8">
          <Logo size="lg" />
        </div>

        <form onSubmit={onSubmit} className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8 sm:p-10 space-y-6 animate-fade-in">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-slate-900">Create an Account</h1>
            <p className="text-sm text-slate-500 mt-1">Join CivicEye to improve your city</p>
          </div>

          {/* DYNAMIC ROLE TOGGLE */}
          <div className="bg-slate-100 p-1.5 rounded-xl flex gap-1 mb-6">
            <button
              type="button"
              onClick={() => setRole('CITIZEN')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${
                role === 'CITIZEN' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <User size={16} /> Citizen
            </button>
            <button
              type="button"
              onClick={() => setRole('WORKER')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${
                role === 'WORKER' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <ShieldCheck size={16} /> Field Worker
            </button>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text" required value={fullName} onChange={e => setFullName(e.target.value)}
                placeholder="John Doe"
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="email" required value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Password (min 8 chars)</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          {error && (
            <div className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
              {error}
            </div>
          )}

          <button
            disabled={busy}
            className={`w-full text-white rounded-xl py-3.5 font-bold text-lg shadow-lg transition-all hover:-translate-y-0.5 disabled:opacity-60 ${
              role === 'WORKER' 
                ? 'bg-gradient-to-r from-orange-500 to-red-600 shadow-orange-600/20 hover:from-orange-600 hover:to-red-700' 
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-600/20 hover:from-blue-700 hover:to-indigo-700'
            }`}
          >
            {busy ? 'Creating Account…' : `Register as ${role === 'WORKER' ? 'Worker' : 'Citizen'}`}
          </button>

          <p className="text-sm text-center text-slate-500 font-medium mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-bold hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}