import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGetWorkerAssignments, apiUpdateWorkerStatus, apiUploadImage, type Assignment } from '../api/client';
import { ArrowLeft, MapPin, ExternalLink, Upload, CheckCircle, XCircle, Camera } from 'lucide-react';

export default function WorkerAssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Upload State
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Reject State
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  function loadData() {
    setLoading(true);
    apiGetWorkerAssignments()
      .then((res) => setAssignments(res.items))
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleUpdate(assignmentId: number, newStatus: string, reason?: string) {
    try {
      let imageUrl = null;
      if (newStatus === 'COMPLETED') {
        if (!file) {
          alert("Please upload an 'After' photo to prove the work is done.");
          return;
        }
        setUploading(true);
        const res = await apiUploadImage(file);
        imageUrl = res.url;
        setUploading(false);
      }

      await apiUpdateWorkerStatus(assignmentId, newStatus, imageUrl, reason);
      alert('Task updated successfully!');
      setFile(null);
      setRejectingId(null);
      loadData();
    } catch (err: any) {
      setUploading(false);
      alert(err?.response?.data?.error ?? 'Failed to update status');
    }
  }

  if (loading) return <div className="p-8 text-center text-slate-500">Loading tasks…</div>;

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8 md:p-12">
      <div className="max-w-4xl mx-auto animate-fade-in">
        <div className="flex items-center justify-between mb-8">
          <Link to="/worker" className="flex items-center gap-2 text-orange-600 font-medium hover:underline">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">My Assignments</h1>
        </div>

        {assignments.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl shadow-sm text-center border border-slate-200">
            <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
            <h2 className="text-xl font-bold text-slate-800">All caught up!</h2>
            <p className="text-slate-500 mt-1">You have no active assignments right now.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {assignments.map((task) => (
              <div key={task.assignment_id} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                {/* Header */}
                <div className="bg-slate-50 border-b border-slate-200 p-5 flex justify-between items-center">
                  <div>
                    <span className="text-xs font-mono font-bold text-slate-400">{task.ticket_no}</span>
                    <h2 className="text-xl font-bold text-slate-800">{task.title}</h2>
                  </div>
                  <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-orange-100 text-orange-700 border border-orange-200">
                    {task.complaint_status.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Body */}
                <div className="p-5 grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-bold text-slate-700 mb-1">Description</p>
                      <p className="text-sm text-slate-600">{task.description}</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700 mb-1">Location</p>
                      <p className="text-sm text-slate-600 flex items-start gap-1">
                        <MapPin size={16} className="mt-0.5 shrink-0 text-slate-400" /> {task.address}
                      </p>
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${task.latitude},${task.longitude}`}
                        target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline mt-2 bg-blue-50 px-2 py-1 rounded"
                      >
                        <ExternalLink size={12} /> Open in Google Maps
                      </a>
                    </div>
                  </div>

                  {/* Citizen's Before Photo */}
                  <div>
                    <p className="text-sm font-bold text-slate-700 mb-2">Citizen's Photo</p>
                    {task.before_image ? (
                      <img src={task.before_image} alt="Before" className="w-full h-40 object-cover rounded-xl border border-slate-200" />
                    ) : (
                      <div className="w-full h-40 bg-slate-50 rounded-xl border border-dashed flex items-center justify-center text-slate-400 text-sm">
                        No photo provided
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="bg-slate-50 border-t border-slate-200 p-5">
                  {rejectingId === task.assignment_id ? (
                    <div className="bg-red-50 p-4 rounded-xl border border-red-200 animate-fade-in">
                      <p className="text-sm font-bold text-red-700 mb-2 flex items-center gap-2"><XCircle size={16}/> Reject Task</p>
                      <textarea
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Why can't you do this task? (e.g., Issue is already fixed, not my department)"
                        className="w-full border border-red-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 mb-3"
                        rows={2}
                      />
                      <div className="flex gap-2">
                        <button onClick={() => handleUpdate(task.assignment_id, 'REJECTED', rejectReason)} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-700">Confirm Reject</button>
                        <button onClick={() => setRejectingId(null)} className="bg-white text-slate-600 px-4 py-2 rounded-lg text-sm font-bold border hover:bg-slate-50">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                      <div className="flex gap-2">
                        {task.complaint_status === 'ASSIGNED' && (
                          <>
                            <button onClick={() => handleUpdate(task.assignment_id, 'ACCEPTED')} className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-md">
                              Accept Task
                            </button>
                            <button onClick={() => setRejectingId(task.assignment_id)} className="bg-white text-red-600 border border-red-200 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-red-50 transition-all">
                              Reject
                            </button>
                          </>
                        )}
                        {task.complaint_status === 'ACCEPTED' && (
                          <button onClick={() => handleUpdate(task.assignment_id, 'IN_PROGRESS')} className="bg-yellow-500 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-yellow-600 transition-all shadow-md">
                            Start Work
                          </button>
                        )}
                        {task.complaint_status === 'RESOLUTION_SUBMITTED' && (
                          <p className="text-sm font-bold text-green-600 flex items-center gap-2">
                            <CheckCircle size={18} /> Waiting for Admin Verification
                          </p>
                        )}
                      </div>

                      {/* Upload Photo & Complete */}
                      {task.complaint_status === 'IN_PROGRESS' && (
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                          <label className="flex-1 sm:flex-none cursor-pointer bg-white border border-slate-300 hover:bg-slate-50 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-700 flex items-center justify-center gap-2 shadow-sm">
                            <Camera size={18} className="text-blue-500"/>
                            {file ? file.name.substring(0, 15) + '...' : 'Upload After Photo'}
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                          </label>
                          <button 
                            onClick={() => handleUpdate(task.assignment_id, 'COMPLETED')} 
                            disabled={uploading || !file}
                            className="bg-green-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-green-700 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {uploading ? 'Uploading...' : 'Submit Work'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}