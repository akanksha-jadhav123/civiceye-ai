export const CATEGORIES = [
  { value: 'ROAD_DAMAGE',   label: 'Road damage / Pothole' },
  { value: 'GARBAGE',       label: 'Garbage accumulation' },
  { value: 'DRAINAGE',      label: 'Drainage / Sewage' },
  { value: 'WATER_LEAKAGE', label: 'Water leakage' },
  { value: 'STREETLIGHT',   label: 'Streetlight failure' },
  { value: 'WATERLOGGING',  label: 'Waterlogging' },
  { value: 'PUBLIC_INFRA',  label: 'Public infrastructure damage' },
] as const;

export type CategoryValue = typeof CATEGORIES[number]['value'];

export const PRIORITY_LABEL: Record<string, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

export const STATUS_LABEL: Record<string, string> = {
  SUBMITTED: 'Submitted',
  AI_ANALYSIS: 'AI Analysis',
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  ASSIGNED: 'Assigned',
  ACCEPTED: 'Accepted',
  IN_PROGRESS: 'In Progress',
  RESOLUTION_SUBMITTED: 'Resolution Submitted',
  RESOLVED: 'Resolved',
  REOPENED: 'Reopened',
  REJECTED: 'Rejected',
};

export const STATUS_COLOR: Record<string, string> = {
  SUBMITTED: 'bg-slate-100 text-slate-700',
  AI_ANALYSIS: 'bg-indigo-100 text-indigo-700',
  UNDER_REVIEW: 'bg-amber-100 text-amber-700',
  APPROVED: 'bg-blue-100 text-blue-700',
  ASSIGNED: 'bg-blue-100 text-blue-700',
  ACCEPTED: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-purple-100 text-purple-700',
  RESOLUTION_SUBMITTED: 'bg-purple-100 text-purple-700',
  RESOLVED: 'bg-green-100 text-green-700',
  REOPENED: 'bg-orange-100 text-orange-700',
  REJECTED: 'bg-red-100 text-red-700',
};