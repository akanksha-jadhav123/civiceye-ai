import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { apiGetAdminDashboard, apiListAdminComplaints, type DashboardStats, type Complaint } from '../api/client';
import { StatusBadge } from '../lib/categories';
import { LayoutDashboard, List, Map, LogOut, AlertCircle, CheckCircle, Clock, Inbox, User, ArrowRight, Activity } from 'lucide-react';
import Logo from '../components/Logo';

export default function AdminHomePage() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch dashboard stats and recent complaints in parallel
    Promise.all([apiGetAdminDashboard(), apiListAdminComplaints()])
      .then(([statsData, complaintsData]) => {
        setStats(statsData);
        setRecentComplaints(complaintsData.items.slice(0, 4)); // Get latest 4
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading dashboard…</div>;

  // Format today's date
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex-col hidden md:flex shrink-0">
        <div className="p-6 border-b border-slate-800">
          <div className="bg-white p-2 rounded-xl w-fit shadow-lg">
            <Logo size="sm" />
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/admin" className="flex items-center gap-3 px-4 py-3 bg-blue-600/10 text-blue-400 rounded-xl font-medium transition-colors">
            <LayoutDashboard size={20} /> Overview
          </Link>
          <Link to="/admin/complaints" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-xl transition-colors">
            <List size={20} /> Complaints
          </Link>
          <Link to="/admin/map" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-xl transition-colors">
            <Map size={20} /> City Map
          </Link>
          <div className="pt-4 mt-4 border-t border-slate-800">
            <Link to="/profile" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white rounded-xl transition-colors">
              <User size={20} /> My Profile
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="px-4 py-2 text-sm text-slate-400 mb-2">
            Logged in as<br/><b className="text-white">{user?.full_name}</b>
          </div>
          <button onClick={logout} className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
            <LogOut size={20} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-10 animate-fade-in overflow-y-auto h-screen">
        <div className="max-w-6xl mx-auto">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Dashboard Overview</h1>
              <p className="text-slate-500 mt-1 flex items-center gap-2">
                <Clock size={14} /> {today}
              </p>
            </div>
            <Link to="/admin/complaints" className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-blue-700 transition-colors w-fit">
              Manage All Complaints
            </Link>
          </div>

          {/* Stat Cards Grid */}
          {stats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 relative overflow-hidden group hover:shadow-md transition-shadow">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 rounded-full group-hover:scale-110 transition-transform"></div>
                <div className="relative">
                  <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                    <Inbox size={20} />
                  </div>
                  <p className="text-slate-500 text-sm font-medium">Total Complaints</p>
                  <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.total || 0}</h3>
                </div>
              </div>
              
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 relative overflow-hidden group hover:shadow-md transition-shadow">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-50 rounded-full group-hover:scale-110 transition-transform"></div>
                <div className="relative">
                  <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center mb-4">
                    <Clock size={20} />
                  </div>
                  <p className="text-slate-500 text-sm font-medium">Under Review</p>
                  <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.byStatus?.['UNDER_REVIEW'] || 0}</h3>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 relative overflow-hidden group hover:shadow-md transition-shadow">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-50 rounded-full group-hover:scale-110 transition-transform"></div>
                <div className="relative">
                  <div className="w-10 h-10 bg-red-100 text-red-600 rounded-xl flex items-center justify-center mb-4">
                    <AlertCircle size={20} />
                  </div>
                  <p className="text-slate-500 text-sm font-medium">Critical Issues</p>
                  <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.critical || 0}</h3>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 relative overflow-hidden group hover:shadow-md transition-shadow">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-green-50 rounded-full group-hover:scale-110 transition-transform"></div>
                <div className="relative">
                  <div className="w-10 h-10 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mb-4">
                    <CheckCircle size={20} />
                  </div>
                  <p className="text-slate-500 text-sm font-medium">Resolved</p>
                  <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.byStatus?.['RESOLVED'] || 0}</h3>
                </div>
              </div>
            </div>
          )}

          {/* Two Column Layout: Chart & Recent Activity */}
          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* Left Column: Status Breakdown Chart */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
              <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Activity size={18} className="text-blue-500" /> Status Distribution
              </h2>
              {stats && stats.byStatus && (
                <div className="space-y-5">
                  {Object.entries(stats.byStatus).sort((a, b) => b[1] - a[1]).map(([status, count]) => {
                    const percentage = stats.total > 0 ? (count / stats.total) * 100 : 0;
                    
                    // Assign colors based on status
                    let barColor = "bg-blue-500";
                    if (status === 'RESOLVED') barColor = "bg-green-500";
                    if (status === 'UNDER_REVIEW' || status === 'AI_ANALYSIS') barColor = "bg-amber-400";
                    if (status === 'REJECTED') barColor = "bg-red-500";
                    if (status === 'IN_PROGRESS' || status === 'ASSIGNED') barColor = "bg-indigo-500";

                    return (
                      <div key={status}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-semibold text-slate-600 capitalize">
                            {status.replace(/_/g, ' ').toLowerCase()}
                          </span>
                          <span className="text-sm font-bold text-slate-800">{count}</span>
                        </div>
                        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${barColor} rounded-full transition-all duration-1000`} 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                  {Object.keys(stats.byStatus).length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-4">No data available yet.</p>
                  )}
                </div>
              )}
            </div>

            {/* Right Column: Recent Complaints Feed */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <List size={18} className="text-orange-500" /> Recent Complaints
                </h2>
                <Link to="/admin/complaints" className="text-xs font-bold text-blue-600 hover:underline">
                  View All
                </Link>
              </div>
              
              <div className="space-y-4">
                {recentComplaints.map(c => (
                  <Link 
                    key={c.id} 
                    to="/admin/complaints"
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-colors group"
                  >
                    <div>
                      <p className="font-bold text-slate-800 text-sm truncate max-w-[180px] sm:max-w-[250px]">{c.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{c.ticket_no}</p>
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      <StatusBadge status={c.status} />
                      <ArrowRight size={16} className="text-slate-300 group-hover:text-blue-500 transition-colors" />
                    </div>
                  </Link>
                ))}
                {recentComplaints.length === 0 && (
                  <p className="text-sm text-slate-500 text-center py-4">No complaints reported yet.</p>
                )}
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}