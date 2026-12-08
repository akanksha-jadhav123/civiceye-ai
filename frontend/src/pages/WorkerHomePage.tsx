import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { apiGetWorkerAssignments, apiUpdateWorkerStatus, type Assignment } from '../api/client';
import { LogOut, ClipboardCheck, MapPin, CheckCircle2, Wrench, User, ArrowRight, RefreshCw, AlertCircle, Play, CheckCircle } from 'lucide-react';
import Logo from '../components/Logo';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';

export default function WorkerHomePage() {
  const { user, logout } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Function to load assignments from the backend
  function loadData(isBackground = false) {
    if (!isBackground) setLoading(true);
    apiGetWorkerAssignments()
      .then((res) => {
        console.log("Fetched assignments:", res.items);
        setAssignments(res.items);
      })
      .catch((err) => {
        console.error("Error fetching assignments:", err);
        if (!isBackground) toast.error('Failed to load assignments');
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }

  // Initial fetch, setup polling, and socket listener
  useEffect(() => {
    loadData();
    
    // Poll every 10 seconds as a fallback
    const interval = setInterval(() => loadData(true), 10000); 

    // REAL-TIME SOCKET LISTENER
    const token = localStorage.getItem('civiceye_token');
    if (token) {
      const socket = io('http://localhost:4000', { auth: { token } });
      
      socket.on('notification', (data) => {
        toast.success(data.message || 'New notification');
        loadData(true); // Reload data instantly
      });

      return () => {
        clearInterval(interval);
        socket.disconnect();
      };
    }

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData(true);
  };

  async function handleAccept(assignmentId: number) {
    try {
      await apiUpdateWorkerStatus(assignmentId, 'ACCEPTED');
      toast.success('Task Accepted!');
      loadData(true);
    } catch (err) {
      toast.error('Failed to accept task');
    }
  }

  // DYNAMIC STATS
  const assignedTasks = assignments.filter(a => a.complaint_status === 'ASSIGNED');
  const inProgressTasks = assignments.filter(a => a.complaint_status === 'ACCEPTED' || a.complaint_status === 'IN_PROGRESS');
  const completedTasks = assignments.filter(a => a.complaint_status === 'RESOLUTION_SUBMITTED');

  // Find the most urgent task (New assigned, or In Progress)
  const nextTask = assignedTasks.length > 0 ? assignedTasks[0] : inProgressTasks.length > 0 ? inProgressTasks[0] : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <Logo size="md" />
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="text-sm font-medium text-slate-500 hidden sm:block">Worker Portal</span>
          <Link to="/profile" className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
            <User size={16} /> <span className="hidden sm:inline">My Profile</span>
          </Link>
          <button onClick={logout} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
            <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto p-6 sm:p-10 animate-fade-in">
        
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Welcome back, {user?.full_name.split(' ')[0]}! 🛠️</h1>
            <p className="text-slate-500 mt-2 text-lg">Here is your live field overview.</p>
          </div>
          <button 
            onClick={handleRefresh} 
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 text-sm font-bold text-slate-700 transition-all"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin text-blue-600' : ''} /> 
            {refreshing ? 'Syncing...' : 'Refresh'}
          </button>
        </div>

        {/* Live Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <Link to="/worker/assignments" className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition-shadow group">
            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <ClipboardCheck size={24} />
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">New Assignments</p>
              <p className="text-3xl font-bold text-slate-900">{loading ? '...' : assignedTasks.length}</p>
            </div>
          </Link>

          <Link to="/worker/assignments" className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition-shadow group">
            <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Wrench size={24} />
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">In Progress</p>
              <p className="text-3xl font-bold text-slate-900">{loading ? '...' : inProgressTasks.length}</p>
            </div>
          </Link>

          <Link to="/worker/assignments" className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition-shadow group">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">Submitted Proofs</p>
              <p className="text-3xl font-bold text-slate-900">{loading ? '...' : completedTasks.length}</p>
            </div>
          </Link>
        </div>

        {/* Next Action Card */}
        {nextTask ? (
          <div className="mb-8 bg-white border border-slate-200 rounded-3xl shadow-lg overflow-hidden relative">
            <div className={`h-2 w-full ${nextTask.complaint_status === 'ASSIGNED' ? 'bg-blue-500' : 'bg-yellow-500'}`}></div>
            <div className="p-6 sm:p-8 flex flex-col md:flex-row justify-between gap-6 items-start md:items-center relative z-10">
              <div className="flex gap-5 items-start">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-inner ${nextTask.complaint_status === 'ASSIGNED' ? 'bg-blue-50 text-blue-600' : 'bg-yellow-50 text-yellow-600'}`}>
                  {nextTask.complaint_status === 'ASSIGNED' ? <AlertCircle size={28} /> : <Play size={28} />}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-400 font-mono tracking-wider">{nextTask.ticket_no}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${nextTask.complaint_status === 'ASSIGNED' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {nextTask.complaint_status === 'ASSIGNED' ? 'Action Required' : 'In Progress'}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-800 text-xl mb-1">{nextTask.title}</h3>
                  <p className="text-sm text-slate-500 flex items-center gap-1.5">
                    <MapPin size={14} className="text-red-400" /> {nextTask.address}
                  </p>
                </div>
              </div>
              
              <div className="shrink-0 flex gap-3 w-full md:w-auto">
                {nextTask.complaint_status === 'ASSIGNED' ? (
                  <button onClick={() => handleAccept(nextTask.assignment_id)} className="flex-1 md:flex-none bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20 flex items-center justify-center gap-2">
                    Accept Task <ArrowRight size={18} />
                  </button>
                ) : (
                  <Link to="/worker/assignments" className="flex-1 md:flex-none bg-yellow-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-yellow-600 transition-all shadow-md shadow-yellow-500/20 flex items-center justify-center gap-2">
                    Continue Work <ArrowRight size={18} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-8 bg-green-50 border border-green-200 rounded-3xl p-8 text-center shadow-sm">
            <CheckCircle size={40} className="mx-auto text-green-500 mb-3" />
            <h3 className="text-xl font-bold text-green-800">All caught up!</h3>
            <p className="text-green-600">You have no new tasks assigned right now.</p>
          </div>
        )}

        <Link
          to="/worker/assignments"
          className="group block bg-[#0B1120] rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 rounded-full mix-blend-screen filter blur-[60px] group-hover:bg-blue-500/30 transition-all"></div>
          <div className="relative z-10 flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                Open Task Manager
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed max-w-md">
                View all your active assignments, open locations in Google Maps, reject tasks, and upload your "After" photos.
              </p>
            </div>
            <div className="hidden sm:flex w-12 h-12 bg-white/10 rounded-full items-center justify-center group-hover:bg-blue-500 transition-colors">
              <ArrowRight className="text-white" />
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}