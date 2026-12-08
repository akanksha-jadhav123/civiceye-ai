import { AlertCircle, Clock, CheckCircle, ShieldAlert, Wrench, ThumbsUp } from 'lucide-react';

export const CATEGORIES = [
  { value: 'ROAD_DAMAGE',   label: 'Road damage / Pothole' },
  { value: 'GARBAGE',       label: 'Garbage accumulation' },
  { value: 'DRAINAGE',      label: 'Drainage / Sewage' },
  { value: 'WATER_LEAKAGE', label: 'Water leakage' },
  { value: 'STREETLIGHT',   label: 'Streetlight failure' },
  { value: 'WATERLOGGING',  label: 'Waterlogging' },
  { value: 'PUBLIC_INFRA',  label: 'Public infrastructure damage' },
] as const;

export const PRIORITY_LABEL: Record<string, string> = {
  LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', CRITICAL: 'Critical',
};

export const STATUS_LABEL: Record<string, string> = {
  SUBMITTED: 'Submitted', AI_ANALYSIS: 'AI Analysis', UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved', ASSIGNED: 'Assigned', ACCEPTED: 'Accepted',
  IN_PROGRESS: 'In Progress', RESOLUTION_SUBMITTED: 'Resolution Submitted',
  RESOLVED: 'Resolved', REOPENED: 'Reopened', REJECTED: 'Rejected',
};

export function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { color: string; icon: any }> = {
    SUBMITTED: { color: 'bg-slate-100 text-slate-700 border-slate-200', icon: Clock },
    AI_ANALYSIS: { color: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: AlertCircle },
    UNDER_REVIEW: { color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
    APPROVED: { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: ThumbsUp },
    ASSIGNED: { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: Wrench },
    ACCEPTED: { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: Wrench },
    IN_PROGRESS: { color: 'bg-purple-50 text-purple-700 border-purple-200', icon: Wrench },
    RESOLUTION_SUBMITTED: { color: 'bg-purple-50 text-purple-700 border-purple-200', icon: CheckCircle },
    RESOLVED: { color: 'bg-green-50 text-green-700 border-green-200', icon: CheckCircle },
    REOPENED: { color: 'bg-orange-50 text-orange-700 border-orange-200', icon: AlertCircle },
    REJECTED: { color: 'bg-red-50 text-red-700 border-red-200', icon: ShieldAlert },
  };

  const { color, icon: Icon } = config[status] || config.SUBMITTED;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${color}`}>
      <Icon size={12} />
      {STATUS_LABEL[status] || status}
    </span>
  );
}