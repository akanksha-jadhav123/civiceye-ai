import { type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

export function ProtectedRoute({ children, roles }: { children: ReactNode; roles?: string[] }) {
  const { user, loading, logout } = useAuth(); // Added logout
  const location = useLocation();

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Checking authentication...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    const fallback = user.role === 'CITIZEN' ? '/citizen' : '/admin';
    
    if (location.pathname.startsWith(fallback)) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-8">
          <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full">
            <h2 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h2>
            <p className="text-slate-600 mb-6">
              You are logged in as <b>{user.role}</b>, but this page requires <b>{roles.join(' or ')}</b>.
            </p>
            <button 
              onClick={logout} 
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium"
            >
              Log out and switch account
            </button>
          </div>
        </div>
      );
    }
    
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
}