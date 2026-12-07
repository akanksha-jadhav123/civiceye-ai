import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGetWorkerAssignments, apiUpdateWorkerStatus, apiUploadImage, type Assignment } from '../api/client';

export default function WorkerAssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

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

  async function handleUpdate(assignmentId: number, newStatus: string) {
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

      await apiUpdateWorkerStatus(assignmentId, newStatus, imageUrl);
      alert('Status updated successfully!');
      setFile(null);
      loadData();
    } catch (err: any) {
      setUploading(false);
      alert(err?.response?.data?.error ?? 'Failed to update status');
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-800">My Tasks</h1>
          <Link to="/worker" className="text-orange-600 hover:underline text-sm font-medium">
            ← Back
          </Link>
        </div>

        {loading ? (
          <div className="text-center text-slate-500">Loading tasks…</div>
        ) : assignments.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl shadow text-center text-slate-500">
            You have no active assignments right now.
          </div>
        ) : (
          <div className="space-y-4">
            {assignments.map((task) => (
              <div key={task.assignment_id} className="bg-white rounded-2xl shadow p-5 border-l-4 border-orange-500">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="text-xs font-mono text-slate-400">{task.ticket_no}</span>
                    <h2 className="text-lg font-bold text-slate-800">{task.title}</h2>
                  </div>
                  <span className="text-xs font-bold px-2 py-1 rounded-full bg-slate-100 text-slate-600">
                    {task.complaint_status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mb-4">{task.description}</p>
                <p className="text-xs text-slate-500 mb-4 flex items-center gap-1">
                  📍 {task.address}
                </p>

                <div className="flex flex-col gap-3 pt-4 border-t">
                  {task.complaint_status === 'ASSIGNED' && (
                    <button onClick={() => handleUpdate(task.assignment_id, 'ACCEPTED')} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 w-fit">
                      Accept Task
                    </button>
                  )}
                  {task.complaint_status === 'ACCEPTED' && (
                    <button onClick={() => handleUpdate(task.assignment_id, 'IN_PROGRESS')} className="bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-yellow-600 w-fit">
                      Start Work (In Progress)
                    </button>
                  )}
                  {task.complaint_status === 'IN_PROGRESS' && (
                    <div className="bg-slate-50 p-4 rounded-xl border">
                      <p className="text-sm font-medium text-slate-700 mb-2">Upload "After" Photo</p>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="mb-3 block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                      <button 
                        onClick={() => handleUpdate(task.assignment_id, 'COMPLETED')} 
                        disabled={uploading || !file}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
                      >
                        {uploading ? 'Uploading...' : 'Submit Resolution'}
                      </button>
                    </div>
                  )}
                  {task.complaint_status === 'RESOLUTION_SUBMITTED' && (
                    <p className="text-sm text-green-600 font-medium">✅ Work completed. Waiting for Admin verification.</p>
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