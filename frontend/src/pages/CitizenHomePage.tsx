import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

export default function CitizenHomePage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen p-6 sm:p-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-blue-700">Citizen Home</h1>
            <p className="text-slate-500 text-sm mt-1">Welcome, <b>{user?.full_name}</b></p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-slate-200 rounded-lg hover:bg-slate-300"
          >
            Log out
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Link
            to="/citizen/report"
            className="block bg-white rounded-2xl shadow p-6 hover:shadow-lg transition"
          >
            <h2 className="text-lg font-semibold text-blue-700">Report an issue →</h2>
            <p className="text-sm text-slate-500 mt-1">
              Upload a photo, pin the location, and submit.
            </p>
          </Link>

          <Link
            to="/citizen/complaints"
            className="block bg-white rounded-2xl shadow p-6 hover:shadow-lg transition"
          >
            <h2 className="text-lg font-semibold text-blue-700">My complaints →</h2>
            <p className="text-sm text-slate-500 mt-1">
              Track the status of everything you've reported.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}