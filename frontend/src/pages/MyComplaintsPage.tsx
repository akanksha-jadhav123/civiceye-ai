import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiListMyComplaints,type Complaint } from '../api/client';
import { CATEGORIES, STATUS_LABEL, STATUS_COLOR, PRIORITY_LABEL } from '../lib/categories';

function categoryLabel(v: string) {
  return CATEGORIES.find((c) => c.value === v)?.label ?? v;
}

export default function MyComplaintsPage() {
  const [items, setItems] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiListMyComplaints()
      .then((r) => setItems(r.items))
      .catch((e) => setError(e?.response?.data?.error ?? 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-blue-700">My complaints</h1>
        <Link
          to="/citizen/report"
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
        >
          + Report issue
        </Link>
      </div>

      {loading && <p className="text-slate-500">Loading…</p>}
      {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">{error}</div>}

      {!loading && items.length === 0 && (
        <div className="bg-white rounded-2xl shadow p-8 text-center text-slate-500">
          You haven't reported any issues yet.
        </div>
      )}

      <ul className="space-y-3">
        {items.map((c) => (
          <li key={c.id} className="bg-white rounded-2xl shadow p-4">
            <Link to={`/citizen/complaints/${c.id}`} className="block hover:bg-slate-50 -m-4 p-4 rounded-2xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-400">{c.ticket_no}</p>
                  <p className="font-semibold text-slate-800">{c.title}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {categoryLabel(c.category_confirmed)} · {new Date(c.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="text-right space-y-1 shrink-0">
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${STATUS_COLOR[c.status] ?? 'bg-slate-100 text-slate-700'}`}>
                    {STATUS_LABEL[c.status] ?? c.status}
                  </span>
                  <div>
                    <span className="text-xs text-slate-400">Priority: {PRIORITY_LABEL[c.priority] ?? c.priority}</span>
                  </div>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}