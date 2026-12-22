import axios from 'axios';

const BASE = 'http://localhost:3001';

const api = axios.create({ baseURL: BASE });

// ── Users ──────────────────────────────────────────────────────────────────
export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  getByRole: (role) => api.get(`/users?role=${role}`),
  findByEmail: (email) => api.get(`/users?email=${email}`),
};

// ── Complaints ─────────────────────────────────────────────────────────────
export const complaintsAPI = {
  getAll: () => api.get('/complaints'),
  getById: (id) => api.get(`/complaints/${id}`),
  getByReporter: (reporterId) => api.get(`/complaints?reporterId=${reporterId}`),
  getByInvestigator: (id) => api.get(`/complaints?assignedInvestigatorId=${id}`),
  getForwardedToPresident: () => api.get('/complaints?forwardedToPresident=true'),
  create: (data) => api.post('/complaints', data),
  update: (id, data) => api.patch(`/complaints/${id}`, data),
};

// ── Investigation Reports ──────────────────────────────────────────────────
export const reportsAPI = {
  getAll: () => api.get('/investigationReports'),
  getByComplaint: (complaintId) => api.get(`/investigationReports?complaintId=${complaintId}`),
  getByInvestigator: (id) => api.get(`/investigationReports?investigatorId=${id}`),
  create: (data) => api.post('/investigationReports', data),
  update: (id, data) => api.patch(`/investigationReports/${id}`, data),
};

// ── Activity Logs ──────────────────────────────────────────────────────────
export const logsAPI = {
  getByComplaint: (complaintId) => api.get(`/activityLogs?complaintId=${complaintId}`),
  create: (data) => api.post('/activityLogs', data),
};

// ── Helper: generate complaint reference number ────────────────────────────
export function generateRefNumber(count) {
  const year = new Date().getFullYear();
  const num = String(count + 1).padStart(4, '0');
  return `HVL-${year}-${num}`;
}

// ── Helper: generate a simple id ──────────────────────────────────────────
export function genId(prefix = '') {
  return `${prefix}${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
}
