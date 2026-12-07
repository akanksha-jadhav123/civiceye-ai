import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  apiListAdminComplaints, apiUpdateComplaintStatus, apiListAdminWorkers, apiAssignWorker,
  apiGetComplaint, type Complaint 
} from '../api/client';
import { STATUS_LABEL, STATUS_COLOR } from '../lib/categories';

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [workers, setWorkers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  function loadData() {
    setLoading(true);
    Promise.all([apiListAdminComplaints(), apiListAdminWorkers()])
      .then(([compRes, workRes]) => {
        setComplaints(compRes.items);
        setWorkers(workRes);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, []);

  async function viewDetails(id: number) {
    try {
      const fullComplaint = await apiGetComplaint(id);
      setSelectedComplaint(fullComplaint);
    } catch (err) {
      alert('Failed to load complaint details');
    }
  }

  async function handleStatusChange(id: number, newStatus: string) {
    if (!confirm(`Are you sure you want to mark this as ${newStatus.replace(/_/g, ' ')}?`)) return;
    try {
      await apiUpdateComplaintStatus(id, newStatus, 'Updated via Admin Dashboard');
      loadData();
      if (selectedComplaint?.id === id) setSelectedComplaint(null);
    } catch (err: any) {
      alert(err?.response?.data?.error ?? 'Failed to update status');
    }
  }

  async function handleAssignWorker(complaintId: number, workerId: string) {
    if (!workerId) return;
    try {
      await apiAssignWorker(complaintId, Number(workerId));
      alert('Worker assigned successfully!');
      loadData();
    } catch (err: any) {
      alert(err?.response?.data?.error ?? 'Failed to assign worker');
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-10 relative">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">All Complaints</h1>
          </div>
          <Link to="/admin" className="text-blue-600 hover:underline text-sm font-medium">← Back to Dashboard</Link>
        </div>

        <div className="bg-white rounded-2xl shadow overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading complaints…</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-600 text-sm uppercase tracking-wider">
                  <th className="p-4 font-semibold">Ticket</th>
                  <th className="p-4 font-semibold">Title</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="p-4 text-sm font-mono text-slate-500">{c.ticket_no}</td>
                    <td className="p-4">
                      <p className="font-medium text-slate-800">{c.title}</p>
                      <p className="text-xs text-slate-500">{c.address || 'No address'}</p>
                    </td>
                    <td className="p-4">
                      <span className={`inline-block text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLOR[c.status] ?? 'bg-slate-100'}`}>
                        {STATUS_LABEL[c.status] ?? c.status}
                      </span>
                    </td>
                    <td className="p-4 space-y-2">
                      <button onClick={() => viewDetails(c.id)} className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-slate-200 w-full max-w-[200px]">
                        View & Verify
                      </button>

                      {c.status === 'APPROVED' && (
                        <select
                          className="border rounded-lg text-sm p-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500 w-full max-w-[200px] bg-orange-50"
                          value=""
                          onChange={(e) => handleAssignWorker(c.id, e.target.value)}
                        >
                          <option value="" disabled>Assign to Worker...</option>
                          {workers.map(w => (
                            <option key={w.id} value={w.id}>{w.full_name}</option>
                          ))}
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* MODAL / POPUP FOR VERIFICATION */}
      {selectedComplaint && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-xl font-bold text-slate-800">{selectedComplaint.title}</h2>
                <p className="text-sm text-slate-500">{selectedComplaint.ticket_no}</p>
              </div>
              <button onClick={() => setSelectedComplaint(null)} className="text-slate-400 hover:text-slate-700 text-2xl font-bold">&times;</button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <p className="text-sm text-slate-500 mb-1">Description</p>
                <p className="text-slate-800">{selectedComplaint.description}</p>
              </div>

              {/* BEFORE & AFTER PHOTOS */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-bold text-slate-700 mb-2">Before (Citizen)</p>
                  {selectedComplaint.images?.find(i => i.kind === 'REPORT') ? (
                    <img src={selectedComplaint.images.find(i => i.kind === 'REPORT')?.url} className="w-full h-48 object-cover rounded-lg border" />
                  ) : (
                    <div className="w-full h-48 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">No photo</div>
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-green-700 mb-2">After (Worker)</p>
                  {selectedComplaint.images?.find(i => i.kind === 'AFTER') ? (
                    <img src={selectedComplaint.images.find(i => i.kind === 'AFTER')?.url} className="w-full h-48 object-cover rounded-lg border" />
                  ) : (
                    <div className="w-full h-48 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">Not uploaded yet</div>
                  )}
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="border-t pt-4">
                <p className="text-sm text-slate-500 mb-2">Verification Actions</p>
                {selectedComplaint.status === 'RESOLUTION_SUBMITTED' ? (
                  <button 
                    onClick={() => handleStatusChange(selectedComplaint.id, 'RESOLVED')} 
                    className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700"
                  >
                    ✅ Verify & Mark as Resolved
                  </button>
                ) : (
                  <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
                    Status is currently <b>{selectedComplaint.status.replace(/_/g, ' ')}</b>. Waiting for Worker to submit resolution.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}