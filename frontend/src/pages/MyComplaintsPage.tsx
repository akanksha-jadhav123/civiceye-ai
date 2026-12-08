import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiListMyComplaints, type Complaint } from '../api/client';
import { CATEGORIES, StatusBadge, PRIORITY_LABEL } from '../lib/categories';
import { Search, Filter, PlusCircle, ArrowLeft } from 'lucide-react';

function categoryLabel(v: string) {
  return CATEGORIES.find((c) => c.value === v)?.label ?? v;
}

export default function MyComplaintsPage() {
  const [items, setItems] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Dynamic Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    apiListMyComplaints()
      .then((r) => setItems(r.items))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Apply filters
  const filteredItems = items.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) || c.ticket_no.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <Link to="/citizen" className="flex items-center gap-2 text-blue-600 font-medium mb-2 hover:underline">
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">My Complaints</h1>
        </div>
        <Link
          to="/citizen/report"
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md shadow-blue-600/20 transition-all"
        >
          <PlusCircle size={18} /> Report New Issue
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by title or ticket no..." 
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="relative w-full sm:w-64">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <select
            value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl w-full appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="AI_ANALYSIS">AI Analysis</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500 text-center py-10">Loading complaints…</p>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-12 text-center">
          <p className="text-slate-500 text-lg">No complaints found matching your filters.</p>
        </div>
      ) : (
        <ul className="grid gap-4">
          {filteredItems.map((c) => (
            <li key={c.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <Link to={`/citizen/complaints/${c.id}`} className="block p-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{c.ticket_no}</span>
                      <span className="text-xs text-slate-400">• {new Date(c.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="font-bold text-lg text-slate-800">{c.title}</p>
                    <p className="text-sm text-slate-500 mt-1">{categoryLabel(c.category_confirmed)}</p>
                  </div>
                  <div className="shrink-0 flex flex-row sm:flex-col items-center sm:items-end gap-2">
                    <StatusBadge status={c.status} />
                    <span className="text-xs font-medium text-slate-500">
                      Priority: {PRIORITY_LABEL[c.priority] ?? c.priority}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}