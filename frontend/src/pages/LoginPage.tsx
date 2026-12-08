import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { Shield, Sparkles, UserCircle, Mail, Lock, Eye, EyeOff, ShieldCheck, Zap, MapPin } from 'lucide-react';
import Logo from '../components/Logo';

export default function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  
  const [email, setEmail] = useState('admin@civiceye.local');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const user = await login(email, password);
      if (user.role === 'CITIZEN') nav('/citizen', { replace: true });
      else if (user.role === 'WORKER') nav('/worker', { replace: true });
      else nav('/admin', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.error ?? 'Invalid credentials. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  // Helper to quickly fill demo accounts
  const fillDemo = (role: string) => {
    if (role === 'admin') { setEmail('admin@civiceye.local'); setPassword('Admin@123'); }
    if (role === 'citizen') { setEmail('citizen@civiceye.local'); setPassword('Citizen@123'); }
    if (role === 'worker') { setEmail('worker@civiceye.local'); setPassword('Worker@123'); }
    setError(null);
  };

  return (
    <div className="min-h-screen flex bg-white selection:bg-blue-200">
      
      {/* Left Side - Dynamic Branding Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0B1120] p-12 flex-col justify-between relative overflow-hidden">
        
        {/* Animated Background Elements */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/30 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-indigo-600/30 rounded-full mix-blend-screen filter blur-[80px]"></div>
        <div className="absolute top-[40%] right-[20%] w-[200px] h-[200px] bg-cyan-400/20 rounded-full mix-blend-screen filter blur-[60px]"></div>
        
        {/* Subtle Grid Pattern Overlay */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay"></div>

        {/* Top Logo */}
        <div className="relative z-10 flex items-center gap-3 text-white">
          <div className="bg-white p-2 rounded-2xl shadow-2xl shadow-blue-500/20">
             <Logo size="md" />
          </div>
        </div>

        {/* Center Content */}
        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-bold tracking-wide uppercase mb-6 backdrop-blur-md">
            <Sparkles size={14} className="text-cyan-400" /> Next-Gen Civic Management
          </div>
          <h1 className="text-5xl font-extrabold text-white mb-6 leading-[1.1] tracking-tight">
            Empowering citizens.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
              Building better cities.
            </span>
          </h1>
          <p className="text-slate-400 text-lg mb-10 leading-relaxed">
            Report issues, track resolutions, and help build a smarter municipality using real-time AI and geospatial data.
          </p>

          {/* Feature Bullets */}
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-slate-300">
              <div className="w-10 h-10 rounded-xl bg-slate-800/50 border border-slate-700 flex items-center justify-center shrink-0">
                <Zap size={18} className="text-yellow-400" />
              </div>
              <span className="font-medium">AI-Powered Issue Classification</span>
            </div>
            <div className="flex items-center gap-4 text-slate-300">
              <div className="w-10 h-10 rounded-xl bg-slate-800/50 border border-slate-700 flex items-center justify-center shrink-0">
                <MapPin size={18} className="text-green-400" />
              </div>
              <span className="font-medium">Live Geospatial Tracking</span>
            </div>
            <div className="flex items-center gap-4 text-slate-300">
              <div className="w-10 h-10 rounded-xl bg-slate-800/50 border border-slate-700 flex items-center justify-center shrink-0">
                <ShieldCheck size={18} className="text-blue-400" />
              </div>
              <span className="font-medium">Verified Worker Resolutions</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-slate-500 text-sm font-medium flex items-center gap-2">
          <ShieldCheck size={16} /> © 2026 CivicEye AI. Secure Government Portal.
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="w-full max-w-md animate-fade-in">
          
          <div className="text-center lg:text-left mb-10">
            <div className="lg:hidden flex justify-center mb-8">
              <Logo size="lg" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back</h2>
            <p className="text-slate-500 mt-2 font-medium">Sign in to access your CivicEye portal</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            
            {/* Email Input */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="email" required value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-slate-800"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'} required value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-slate-800"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-2">
                <Shield size={18} className="shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            <button
              disabled={busy}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl py-4 font-bold text-lg shadow-xl shadow-blue-600/20 transition-all hover:-translate-y-0.5 disabled:opacity-60"
            >
              {busy ? 'Authenticating…' : 'Sign in'}
            </button>
          </form>

          <p className="text-sm text-center text-slate-500 mt-8 font-medium">
            New to CivicEye?{' '}
            <Link to="/register" className="text-blue-600 font-bold hover:underline">Register as citizen</Link>
          </p>

          {/* Premium Demo Accounts Section */}
          <div className="mt-10 pt-8 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 text-center">Quick Demo Access</p>
            <div className="grid grid-cols-1 gap-2">
              <button onClick={() => fillDemo('admin')} className="group flex items-center justify-between text-sm p-3 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:shadow-md transition-all">
                <span className="flex items-center gap-3 font-bold text-slate-700 group-hover:text-blue-700"><Shield size={16} className="text-blue-500"/> Administrator</span>
                <span className="text-xs font-medium text-slate-400 bg-slate-100 group-hover:bg-blue-50 px-2 py-1 rounded-md">Click to fill</span>
              </button>
              <button onClick={() => fillDemo('citizen')} className="group flex items-center justify-between text-sm p-3 bg-white border border-slate-200 rounded-xl hover:border-green-400 hover:shadow-md transition-all">
                <span className="flex items-center gap-3 font-bold text-slate-700 group-hover:text-green-700"><UserCircle size={16} className="text-green-500"/> Citizen</span>
                <span className="text-xs font-medium text-slate-400 bg-slate-100 group-hover:bg-green-50 px-2 py-1 rounded-md">Click to fill</span>
              </button>
              <button onClick={() => fillDemo('worker')} className="group flex items-center justify-between text-sm p-3 bg-white border border-slate-200 rounded-xl hover:border-orange-400 hover:shadow-md transition-all">
                <span className="flex items-center gap-3 font-bold text-slate-700 group-hover:text-orange-700"><ShieldCheck size={16} className="text-orange-500"/> Field Worker</span>
                <span className="text-xs font-medium text-slate-400 bg-slate-100 group-hover:bg-orange-50 px-2 py-1 rounded-md">Click to fill</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}