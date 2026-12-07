import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { apiGetAdminDashboard, type DashboardStats } from '../api/client';

export default function AdminHomePage() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiGetAdminDashboard()
      .then((s) => setStats(s))
      .catch((err) => setError(err?.response?.data?.error ?? 'Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading dashboard…</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-10">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">
              Welcome, <b>{user?.full_name}</b> ({user?.role})
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/admin/map"
              className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 font-medium shadow-sm transition"
            >
              View City Map
            </Link>
            <Link
              to="/admin/complaints"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm transition"
            >
              Manage Complaints
            </Link>
            <button onClick={logout} className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition">
              Log out
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 border border-red-200">
            {error}
          </div>
        )}

        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-2xl shadow p-6 border-l-4 border-blue-500">
              <p className="text-sm text-slate-500 font-medium">Total Complaints</p>
              <p className="text-4xl font-bold text-slate-800 mt-2">{stats.total || 0}</p>
            </div>
            
            <div className="bg-white rounded-2xl shadow p-6 border-l-4 border-amber-500">
              <p className="text-sm text-slate-500 font-medium">Under Review</p>
              <p className="text-4xl font-bold text-slate-800 mt-2">{stats.byStatus?.['UNDER_REVIEW'] || 0}</p>
            </div>

            <div className="bg-white rounded-2xl shadow p-6 border-l-4 border-red-500">
              <p className="text-sm text-slate-500 font-medium">Critical Priority</p>
              <p className="text-4xl font-bold text-slate-800 mt-2">{stats.critical || 0}</p>
            </div>

            <div className="bg-white rounded-2xl shadow p-6 border-l-4 border-green-500">
              <p className="text-sm text-slate-500 font-medium">Resolved</p>
              <p className="text-4xl font-bold text-slate-800 mt-2">{stats.byStatus?.['RESOLVED'] || 0}</p>
            </div>
          </div>
        )}

        {stats && stats.byStatus && (
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Complaints by Status</h2>
            <div className="space-y-3">
              {Object.keys(stats.byStatus).length === 0 ? (
                <p className="text-sm text-slate-500">No complaints in the database yet.</p>
              ) : (
                Object.entries(stats.byStatus).map(([status, count]) => (
                  <div key={status} className="flex justify-between items-center border-b pb-2 last:border-0">
                    <span className="text-sm font-medium text-slate-600">{status.replace(/_/g, ' ')}</span>
                    <span className="bg-slate-100 px-3 py-1 rounded-full text-sm font-bold">{count}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}