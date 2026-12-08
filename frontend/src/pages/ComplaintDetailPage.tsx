import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiGetComplaint, apiReopenComplaint, apiSubmitFeedback, type Complaint } from '../api/client';
import { CATEGORIES, StatusBadge, PRIORITY_LABEL } from '../lib/categories';
import { Star, MessageSquare, RotateCcw, AlertTriangle } from 'lucide-react';

function categoryLabel(v: string) {
  return CATEGORIES.find((c) => c.value === v)?.label ?? v;
}

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const [c, setC] = useState<Complaint | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Feedback state
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  // Reopen state
  const [showReopen, setShowReopen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');

  useEffect(() => {
    if (!id) return;
    apiGetComplaint(Number(id))
      .then((x) => {
        setC(x);
        if (x.rating) setFeedbackSent(true);
      })
      .catch((e) => setError(e?.response?.data?.error ?? 'Failed to load'))
      .finally(() => setLoading(false));
  }, [id]);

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

  async function handleFeedback() {
    if (rating === 0) return alert('Please select a star rating');
    try {
      await apiSubmitFeedback(Number(id), rating, comment);
      setFeedbackSent(true);
    } catch (err: any) {
      alert(err?.response?.data?.error || 'Failed to submit feedback');
    }
  }

  async function handleReopen() {
    if (!reopenReason.trim()) return alert('Please provide a reason');
    try {
      const res = await apiReopenComplaint(Number(id), reopenReason);
      setC(res.complaint);
      setShowReopen(false);
    } catch (err: any) {
      alert(err?.response?.data?.error || 'Failed to reopen');
    }
  }

  if (loading) return <div className="p-8 text-slate-500">Loading…</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!c) return null;

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-8">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-blue-700">Complaint {c.ticket_no}</h1>
        <Link to="/citizen/complaints" className="text-sm text-blue-600 hover:underline">← Back</Link>
      </div>

      <div className="bg-white rounded-2xl shadow p-6 space-y-6">
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={c.status} />
          <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-700">
            Priority: {PRIORITY_LABEL[c.priority] ?? c.priority}
          </span>
          <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-700">
            Category: {categoryLabel(c.category_confirmed)}
          </span>
        </div>

        {c.category_ai && (
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-sm flex items-start gap-3">
            <span className="text-xl">✨</span>
            <div>
              <p className="font-semibold text-blue-800">AI Suggestion</p>
              <p className="text-blue-700">
                Our AI suggests the category is <b>{categoryLabel(c.category_ai)}</b> ({((c.ai_confidence || 0) * 100).toFixed(1)}% confidence).
              </p>
            </div>
          </div>
        )}

        <div>
          <h2 className="text-lg font-semibold">{c.title}</h2>
          <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">{c.description}</p>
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

        {/* FEEDBACK SECTION - Show only if RESOLVED */}
        {c.status === 'RESOLVED' && (
          <div className="border-t border-slate-200 pt-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <MessageSquare size={18} /> Resolution Feedback
            </h3>
            
            {feedbackSent ? (
              <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-200">
                <p className="font-bold">Thank you for your feedback! ⭐</p>
                <div className="flex gap-1 mt-2 text-yellow-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={20} fill={star <= (c.rating || rating) ? "currentColor" : "none"} />
                  ))}
                </div>
                {c.feedback_comment && <p className="text-sm mt-2 text-green-600 italic">"{c.feedback_comment}"</p>}
              </div>
            ) : (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="text-sm text-slate-600 mb-3">How satisfied are you with the resolution?</p>
                <div className="flex gap-2 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHover(star)}
                      onMouseLeave={() => setHover(0)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star size={28} className={star <= (hover || rating) ? "text-yellow-500" : "text-slate-300"} fill={star <= (hover || rating) ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Any additional comments?"
                  className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
                  rows={2}
                />
                <button onClick={handleFeedback} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
                  Submit Feedback
                </button>
              </div>
            )}

            {/* Reopen Button */}
            {!showReopen ? (
              <button onClick={() => setShowReopen(true)} className="mt-4 flex items-center gap-2 text-sm text-red-600 font-medium hover:underline">
                <RotateCcw size={16} /> Not satisfied? Reopen this issue.
              </button>
            ) : (
              <div className="mt-4 bg-red-50 p-4 rounded-xl border border-red-200">
                <p className="text-sm font-bold text-red-700 flex items-center gap-2 mb-2">
                  <AlertTriangle size={16} /> Reopen Issue
                </p>
                <textarea
                  value={reopenReason}
                  onChange={(e) => setReopenReason(e.target.value)}
                  placeholder="Why are you reopening this issue? (e.g., The pothole is still there)"
                  className="w-full border border-red-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 mb-3"
                  rows={2}
                />
                <div className="flex gap-2">
                  <button onClick={handleReopen} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700">Confirm Reopen</button>
                  <button onClick={() => setShowReopen(false)} className="bg-white text-slate-600 px-4 py-2 rounded-lg text-sm font-medium border hover:bg-slate-50">Cancel</button>
                </div>
              </div>
            )}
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