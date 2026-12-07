import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

export default function WorkerHomePage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8 bg-white p-4 rounded-2xl shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-orange-600">Worker App</h1>
            <p className="text-slate-500 text-sm">Welcome, <b>{user?.full_name}</b></p>
          </div>
          <button onClick={logout} className="px-4 py-2 bg-slate-200 rounded-lg hover:bg-slate-300">
            Log out
          </button>
        </div>

        <Link
          to="/worker/assignments"
          className="block bg-white rounded-2xl shadow p-6 hover:shadow-lg transition border-l-4 border-orange-500"
        >
          <h2 className="text-lg font-semibold text-slate-800">My Assignments →</h2>
          <p className="text-sm text-slate-500 mt-1">
            View tasks assigned to you by the admin and update their status.
          </p>
        </Link>
      </div>
    </div>
  );
}