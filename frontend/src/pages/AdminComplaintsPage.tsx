import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  apiListAdminComplaints, apiUpdateComplaintStatus, apiListAdminWorkers, apiAssignWorker,
  apiGetComplaint, type Complaint 
} from '../api/client';
import { StatusBadge } from '../lib/categories';
import { ArrowLeft, Search, ShieldAlert, CheckCircle, Smartphone, Download, XCircle, ThumbsUp } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [workers, setWorkers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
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

  const filteredComplaints = complaints.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) || 
    c.ticket_no.toLowerCase().includes(search.toLowerCase())
  );

  async function viewDetails(id: number) {
    try {
      const fullComplaint = await apiGetComplaint(id);
      setSelectedComplaint(fullComplaint);
    } catch (err) { alert('Failed to load details'); }
  }

  async function handleStatusChange(id: number, newStatus: string) {
    if (!confirm(`Mark as ${newStatus.replace(/_/g, ' ')}?`)) return;
    try {
      await apiUpdateComplaintStatus(id, newStatus, 'Updated via Admin');
      toast.success(`Task marked as ${newStatus}`);
      loadData();
      if (selectedComplaint?.id === id) setSelectedComplaint(null);
    } catch (err: any) { toast.error(err?.response?.data?.error || 'Failed to update'); }
  }

  async function handleAssignWorker(complaintId: number, workerId: string) {
    if (!workerId) return;
    try {
      await apiAssignWorker(complaintId, Number(workerId));
      toast.success('Task assigned to worker!');
      loadData();
    } catch (err: any) { toast.error('Failed to assign'); }
  }

  function handleExportCSV() {
    if (!complaints.length) return;
    const headers = ["Ticket No", "Title", "Status", "Priority", "Category", "Date"];
    const csvData = complaints.map(c => [
      c.ticket_no, `"${c.title.replace(/"/g, '""')}"`, c.status, c.priority, c.category_confirmed,
      new Date(c.created_at).toLocaleDateString()
    ]);
    const csvContent = [headers.join(","), ...csvData.map(row => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `civiceye_complaints_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8 md:p-12">
      <div className="max-w-7xl mx-auto animate-fade-in">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <Link to="/admin" className="flex items-center gap-2 text-blue-600 font-medium mb-2 hover:underline">
              <ArrowLeft size={16} /> Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-slate-900">Manage Complaints</h1>
            <p className="text-slate-500 mt-1">Approve issues and assign them to field workers.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text" placeholder="Search ticket or title..." 
                value={search} onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button onClick={handleExportCSV} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 shadow-sm transition-colors w-full sm:w-auto">
              <Download size={18} /> Export CSV
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-500">Loading records…</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                  <th className="p-5 font-bold">Ticket</th>
                  <th className="p-5 font-bold">Issue Details</th>
                  <th className="p-5 font-bold">Status</th>
                  <th className="p-5 font-bold text-right min-w-[250px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredComplaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-5 text-sm font-mono font-medium text-blue-600">{c.ticket_no}</td>
                    <td className="p-5">
                      <p className="font-bold text-slate-800">{c.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 max-w-xs truncate">{c.address || 'No address'}</p>
                    </td>
                    <td className="p-5">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="p-5 text-right flex justify-end gap-2 items-center">
                      <button 
                        onClick={() => viewDetails(c.id)} 
                        className="bg-white border border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm"
                      >
                        View Proof
                      </button>

                      {/* If AI Analysis, show Approve button */}
                      {(c.status === 'AI_ANALYSIS' || c.status === 'UNDER_REVIEW') && (
                        <button 
                          onClick={() => handleStatusChange(c.id, 'APPROVED')} 
                          className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-green-700 transition-colors shadow-sm flex items-center gap-1"
                        >
                          <ThumbsUp size={14} /> Approve
                        </button>
                      )}

                      {/* If Approved, show Assign Dropdown */}
                      {c.status === 'APPROVED' && (
                        <select
                          className="border border-orange-300 rounded-lg text-sm p-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-orange-50 text-orange-800 font-bold"
                          value="" onChange={(e) => handleAssignWorker(c.id, e.target.value)}
                        >
                          <option value="" disabled>Assign Worker ↓</option>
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

      {/* Verification Modal (Keep exactly as it was) */}
      {selectedComplaint && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-start sticky top-0 bg-white/90 backdrop-blur z-10">
              <div>
                <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md mb-2 inline-block">
                  {selectedComplaint.ticket_no}
                </span>
                <h2 className="text-2xl font-bold text-slate-900">{selectedComplaint.title}</h2>
              </div>
              <button onClick={() => setSelectedComplaint(null)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">✕</button>
            </div>

            <div className="p-8 space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-3 text-slate-700 font-bold text-sm">
                    <ShieldAlert size={16} className="text-red-500"/> Citizen Photo
                  </div>
                  {selectedComplaint.images?.find(i => i.kind === 'REPORT') ? (
                    <img src={selectedComplaint.images.find(i => i.kind === 'REPORT')?.url} className="w-full h-56 object-cover rounded-2xl border border-slate-200 shadow-sm" />
                  ) : (
                    <div className="w-full h-56 bg-slate-50 border border-dashed border-slate-300 rounded-2xl flex items-center justify-center text-slate-400 text-sm">No photo provided</div>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-3 text-slate-700 font-bold text-sm">
                    <Smartphone size={16} className="text-green-500"/> Worker Proof
                  </div>
                  {selectedComplaint.images?.find(i => i.kind === 'AFTER') ? (
                    <img src={selectedComplaint.images.find(i => i.kind === 'AFTER')?.url} className="w-full h-56 object-cover rounded-2xl border-2 border-green-500 shadow-sm" />
                  ) : (
                    <div className="w-full h-56 bg-slate-50 border border-dashed border-slate-300 rounded-2xl flex items-center justify-center text-slate-400 text-sm">Pending worker upload</div>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-6">
                {selectedComplaint.status === 'RESOLUTION_SUBMITTED' ? (
                  <button 
                    onClick={() => handleStatusChange(selectedComplaint.id, 'RESOLVED')} 
                    className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 shadow-lg shadow-green-600/30 transition-all hover:-translate-y-0.5"
                  >
                    <CheckCircle size={20} /> Verify & Close Issue
                  </button>
                ) : (
                  <div className="text-center text-sm text-slate-500 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    Current Status: <b className="uppercase text-slate-800">{selectedComplaint.status.replace(/_/g, ' ')}</b>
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