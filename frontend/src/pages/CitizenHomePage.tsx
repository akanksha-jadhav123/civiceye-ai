import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { PlusCircle, ClipboardList, LogOut, User, Activity, CheckCircle, Clock } from 'lucide-react';
import Logo from '../components/Logo';
import { apiListMyComplaints, type Complaint } from '../api/client';
import { StatusBadge } from '../lib/categories';

export default function CitizenHomePage() {
  const { user, logout } = useAuth();
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiListMyComplaints()
      .then((res) => {
        const items = res.items;
        setRecentComplaints(items.slice(0, 3)); // Get latest 3
        
        const resolved = items.filter(c => c.status === 'RESOLVED').length;
        setStats({
          total: items.length,
          active: items.length - resolved,
          resolved: resolved
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Dynamic Greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <Logo size="md" />
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="text-sm font-medium text-slate-500 hidden sm:block">
            {getGreeting()}, <b className="text-slate-800">{user?.full_name.split(' ')[0]}</b>
          </span>
          <Link to="/profile" className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
            <User size={16} /> <span className="hidden sm:inline">My Profile</span>
          </Link>
          <button onClick={logout} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
            <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto p-6 sm:p-10 animate-fade-in">
        
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">{getGreeting()}, {user?.full_name.split(' ')[0]}! 👋</h1>
          <p className="text-slate-500 mt-2 text-lg">Here is an overview of your civic contributions.</p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
              <Activity size={24} />
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">Total Reported</p>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">Active Issues</p>
              <p className="text-2xl font-bold text-slate-900">{stats.active}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center shrink-0">
              <CheckCircle size={24} />
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">Resolved</p>
              <p className="text-2xl font-bold text-slate-900">{stats.resolved}</p>
            </div>
          </div>
        </div>

        {/* Main Action Cards */}
        <div className="grid sm:grid-cols-2 gap-6 mb-10">
          {/* Report Card */}
          <Link
            to="/citizen/report"
            className="group relative bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 shadow-xl shadow-blue-900/10 hover:shadow-2xl hover:-translate-y-1 transition-all overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <PlusCircle size={120} />
            </div>
            <div className="relative z-10">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6 text-white">
                <PlusCircle size={24} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Report an Issue</h2>
              <p className="text-blue-100 text-sm leading-relaxed">
                Upload a photo, pin the location on the map, and let our AI analyze the problem instantly.
              </p>
            </div>
          </Link>

          {/* Track Card */}
          <Link
            to="/citizen/complaints"
            className="group relative bg-white rounded-3xl p-8 shadow-lg shadow-slate-200/50 border border-slate-100 hover:border-slate-300 hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 text-slate-100 opacity-50 group-hover:opacity-100 transition-opacity">
              <ClipboardList size={120} />
            </div>
            <div className="relative z-10">
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-6 text-slate-700">
                <ClipboardList size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">My Complaints</h2>
              <p className="text-slate-500 text-sm leading-relaxed">
                Track the live status of everything you've reported and view resolution photos.
              </p>
            </div>
          </Link>
        </div>

        {/* Recent Activity Section */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">Recent Activity</h2>
            <Link to="/citizen/complaints" className="text-sm text-blue-600 font-medium hover:underline">
              View All →
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Loading recent issues…</p>
          ) : recentComplaints.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-slate-500">You haven't reported any issues yet.</p>
              <Link to="/citizen/report" className="text-blue-600 font-medium hover:underline mt-2 inline-block">
                Report your first issue
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentComplaints.map((c) => (
                <Link 
                  key={c.id} 
                  to={`/citizen/complaints/${c.id}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 transition-colors gap-4"
                >
                  <div>
                    <p className="font-bold text-slate-800">{c.title}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {c.ticket_no} • {new Date(c.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <StatusBadge status={c.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}