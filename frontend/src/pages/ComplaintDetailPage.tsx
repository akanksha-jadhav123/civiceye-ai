import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiGetComplaint, type Complaint } from '../api/client';
import { CATEGORIES, STATUS_LABEL, STATUS_COLOR, PRIORITY_LABEL } from '../lib/categories';

function categoryLabel(v: string) {
  return CATEGORIES.find((c) => c.value === v)?.label ?? v;
}

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const [c, setC] = useState<Complaint | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch complaint
  useEffect(() => {
    if (!id) return;
    apiGetComplaint(Number(id))
      .then((x) => setC(x))
      .catch((e) => setError(e?.response?.data?.error ?? 'Failed to load'))
      .finally(() => setLoading(false));
  }, [id]);

  // Poll for AI updates every 3 seconds if status is AI_ANALYSIS
  useEffect(() => {
    if (!c || c.status !== 'AI_ANALYSIS') return;

    const timer = setInterval(() => {
      apiGetComplaint(Number(id)).then((updated) => {
        setC(updated);
        if (updated.status !== 'AI_ANALYSIS') clearInterval(timer);
      }).catch(console.error);
    }, 3000);

    return () => clearInterval(timer);
  }, [c, id]);

  if (loading) return <div className="p-8 text-slate-500">Loading…</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!c) return null;

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-8">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-blue-700">Complaint {c.ticket_no}</h1>
        <Link to="/citizen" className="text-sm text-blue-600 hover:underline">← Back</Link>
      </div>

      <div className="bg-white rounded-2xl shadow p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLOR[c.status] ?? 'bg-slate-100'}`}>
            {STATUS_LABEL[c.status] ?? c.status}
          </span>
          <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-700">
            Priority: {PRIORITY_LABEL[c.priority] ?? c.priority}
          </span>
          <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-700">
            User Category: {categoryLabel(c.category_confirmed)}
          </span>
        </div>

        {/* AI SUGGESTION BOX */}
        {c.category_ai && (
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-sm flex items-start gap-3">
            <span className="text-xl">✨</span>
            <div>
              <p className="font-semibold text-blue-800">AI Suggestion</p>
              <p className="text-blue-700">
                Our AI analyzed this issue and suggests the category is <b>{categoryLabel(c.category_ai)}</b>.
              </p>
              {c.ai_confidence && (
                <p className="text-xs text-blue-500 mt-1">
                  Confidence: {(c.ai_confidence * 100).toFixed(1)}%
                </p>
              )}
            </div>
          </div>
        )}

        {c.status === 'AI_ANALYSIS' && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 text-sm text-indigo-700 animate-pulse">
            ✨ AI is analyzing your complaint...
          </div>
        )}

        <div>
          <h2 className="text-lg font-semibold">{c.title}</h2>
          <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">{c.description}</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500">Reported by</p>
            <p className="font-medium">{c.citizen_name}</p>
          </div>
          <div>
            <p className="text-slate-500">Reported on</p>
            <p className="font-medium">{new Date(c.created_at).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-slate-500">Address</p>
            <p className="font-medium">{c.address || '—'}</p>
          </div>
          <div>
            <p className="text-slate-500">GPS</p>
            <p className="font-medium">{c.latitude}, {c.longitude}</p>
          </div>
        </div>

        {c.images && c.images.length > 0 && (
          <div>
            <p className="text-sm text-slate-500 mb-2">Photos</p>
            <div className="flex flex-wrap gap-2">
              {c.images.map((img) => (
                <a key={img.id} href={img.url} target="_blank" rel="noreferrer">
                  <img src={img.url} alt="" className="h-32 rounded-lg border object-cover" />
                </a>
              ))}
            </div>
          </div>
        )}

        <div>
          <p className="text-sm text-slate-500 mb-2">Status history</p>
          <ol className="space-y-2">
            {(c.status_history ?? []).map((h) => (
              <li key={h.id} className="text-sm">
                <span className="font-medium">{h.from_status ?? '—'} → {h.to_status}</span>
                {h.remarks && <span className="text-slate-500"> · {h.remarks}</span>}
                <div className="text-xs text-slate-400">
                  {h.changed_by_name} · {new Date(h.created_at).toLocaleString()}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}