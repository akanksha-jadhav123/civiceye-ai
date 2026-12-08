import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1';

export const api = axios.create({ baseURL: API_BASE, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('civiceye_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('civiceye_token');
      localStorage.removeItem('civiceye_user');
      if (window.location.pathname !== '/login') window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export type Role = 'CITIZEN' | 'ADMIN' | 'DEPT_MANAGER' | 'WORKER';

export interface User {
  id: number;
  email: string;
  role: Role;
  full_name: string;
  org_id: number | null;
  phone?: string | null;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Complaint {
  id: number;
  ticket_no: string;
  citizen_id: number;
  citizen_name: string;
  title: string;
  description: string;
  category_confirmed: string;
  category_ai: string | null;
  ai_confidence: number | null;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: string;
  latitude: number;
  longitude: number;
  address: string | null;
  created_at: string;
  updated_at?: string;
  images?: any[];
  status_history?: any[];
  rating?: number | null;
  feedback_comment?: string | null;
  ai_summary?: string | null; // Added for the new AI Summarization feature
}

export interface Assignment {
  assignment_id: number;
  assignment_status: string;
  id: number;
  ticket_no: string;
  title: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  complaint_status: string;
  before_image: string | null;
}

export interface DashboardStats {
  total: number;
  critical: number;
  byStatus: Record<string, number>;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ---- auth ----
export async function apiLogin(payload: { email: string; password: string }): Promise<AuthResponse> {
  const { data } = await api.post('/auth/login', payload);
  return data.data;
}

export async function apiRegister(payload: {
  email: string; password: string; full_name: string; role?: string; admin_code?: string;
}): Promise<AuthResponse> {
  const { data } = await api.post('/auth/register', payload);
  return data.data;
}

export async function apiMe(): Promise<User> {
  const { data } = await api.get('/auth/me');
  return data.data.user;
}

export async function apiUpdateProfile(payload: { full_name: string; phone?: string }): Promise<User> {
  const { data } = await api.patch('/auth/me', payload);
  return data.data.user;
}

export async function apiChangePassword(payload: { old_password: string; new_password: string }): Promise<void> {
  await api.patch('/auth/me/password', payload);
}

// ---- complaints ----
export async function apiCreateComplaint(payload: any): Promise<Complaint> {
  const { data } = await api.post('/complaints', payload);
  return data.data.complaint;
}

export async function apiListMyComplaints(): Promise<Paginated<Complaint>> {
  const { data } = await api.get('/complaints/my');
  return data.data;
}

export async function apiGetComplaint(id: number): Promise<Complaint> {
  const { data } = await api.get(`/complaints/${id}`);
  return data.data.complaint;
}

// ---- uploads ----
export async function apiUploadImage(file: File): Promise<{ url: string; public_id: string }> {
  const fd = new FormData();
  fd.append('image', file);
  const { data } = await api.post('/uploads/image', fd, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data.data;
}

// ---- admin ----
export async function apiGetAdminDashboard(): Promise<DashboardStats> {
  const { data } = await api.get('/admin/dashboard');
  return data.data.stats;
}

export async function apiListAdminComplaints(): Promise<Paginated<Complaint>> {
  const { data } = await api.get('/admin/complaints');
  return data.data;
}

export async function apiUpdateComplaintStatus(id: number, status: string, remarks?: string): Promise<Complaint> {
  const { data } = await api.patch(`/admin/complaints/${id}/status`, { status, remarks });
  return data.data.complaint;
}

export async function apiListAdminWorkers(): Promise<any[]> {
  const { data } = await api.get('/admin/workers');
  return data.data.workers;
}

export async function apiAssignWorker(complaintId: number, workerId: number): Promise<void> {
  await api.post(`/admin/complaints/${complaintId}/assign`, { worker_id: workerId });
}

// ---- worker ----
export async function apiGetWorkerAssignments(): Promise<{ items: Assignment[] }> {
  const { data } = await api.get('/worker/assignments');
  return data.data;
}

export async function apiUpdateWorkerStatus(assignmentId: number, status: string, image_url?: string | null, remarks?: string): Promise<void> {
  await api.patch(`/worker/assignments/${assignmentId}/status`, { status, image_url, remarks });
}

// ---- chat & feedback ----
export async function apiChat(message: string): Promise<string> {
  const { data } = await api.post('/chat', { message });
  return data.data.reply;
}

export async function apiReopenComplaint(id: number, reason: string): Promise<any> {
  const { data } = await api.post(`/complaints/${id}/reopen`, { reason });
  return data.data;
}

export async function apiSubmitFeedback(id: number, rating: number, comment: string): Promise<any> {
  const { data } = await api.post(`/complaints/${id}/feedback`, { rating, comment });
  return data.data;
}