import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { apiUpdateProfile, apiChangePassword } from '../api/client';
import { User, Mail, Shield, Phone, Lock, ArrowLeft, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const nav = useNavigate();

  // Profile State
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password State
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updatedUser = await apiUpdateProfile({ full_name: fullName, phone });
      setUser(updatedUser); // Update global state
      localStorage.setItem('civiceye_user', JSON.stringify(updatedUser));
      toast.success('Profile updated successfully!');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPass.length < 8) return toast.error('Password must be at least 8 characters');
    setSavingPass(true);
    try {
      await apiChangePassword({ old_password: oldPass, new_password: newPass });
      toast.success('Password changed successfully!');
      setOldPass('');
      setNewPass('');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to change password');
    } finally {
      setSavingPass(false);
    }
  }

  const getRoleBadge = () => {
    if (user?.role === 'ADMIN') return 'bg-blue-100 text-blue-700 border-blue-200';
    if (user?.role === 'WORKER') return 'bg-orange-100 text-orange-700 border-orange-200';
    return 'bg-green-100 text-green-700 border-green-200';
  };

  const getDashboardPath = () => {
    if (user?.role === 'CITIZEN') return '/citizen';
    if (user?.role === 'WORKER') return '/worker';
    return '/admin';
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-10">
      <div className="max-w-4xl mx-auto animate-fade-in">
        
        <button onClick={() => nav(getDashboardPath())} className="flex items-center gap-2 text-slate-500 font-medium mb-6 hover:text-slate-800 transition-colors">
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <div className="grid md:grid-cols-3 gap-6">
          
          {/* Left Column - Overview Card */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 text-center sticky top-24">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full mx-auto flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-500/30 mb-4">
                {user?.full_name.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-xl font-bold text-slate-900">{user?.full_name}</h2>
              <p className="text-sm text-slate-500 mb-4">{user?.email}</p>
              
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${getRoleBadge()}`}>
                {user?.role.replace('_', ' ')}
              </span>

              <div className="mt-8 pt-6 border-t border-slate-100 text-left space-y-3">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Mail size={16} className="text-slate-400" /> {user?.email}
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Shield size={16} className="text-slate-400" /> Account Status: Active
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Forms */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Personal Info */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <User size={20} className="text-blue-600" /> Personal Information
              </h3>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number (Optional)</label>
                  <input
                    type="text" value={phone} onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 234 567 8900"
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit" disabled={savingProfile}
                  className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>

            {/* Security */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Lock size={20} className="text-red-500" /> Security
              </h3>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Current Password</label>
                  <input
                    type="password" value={oldPass} onChange={(e) => setOldPass(e.target.value)} required
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                  <input
                    type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} required minLength={8}
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <button
                  type="submit" disabled={savingPass}
                  className="bg-slate-800 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-slate-900 transition-colors disabled:opacity-50"
                >
                  {savingPass ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}