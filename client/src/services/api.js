import axios from 'axios';

// Centralised backend URL. Configure it in client/.env via VITE_API_URL.
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Error type thrown by every api call. `status` is the HTTP status when the
 * server responded, and `details` carries field-level validation messages.
 */
export class ApiError extends Error {
  constructor(message, { status = null, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

const authHeaders = (token) =>
  token ? { Authorization: `Bearer ${token}` } : {};

const formatValidationDetails = (details) => {
  if (!Array.isArray(details)) return '';
  return details
    .map((item) => {
      if (!item) return '';
      if (typeof item === 'string') return item;
      if (item.message) return item.message;
      if (item.path) return `${item.path}: invalid value`;
      return '';
    })
    .filter(Boolean)
    .join(' · ');
};

const STATUS_FALLBACKS = {
  400: 'The request was invalid. Please review the details and try again.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested item could not be found. It may have been removed.',
  409: 'That record already exists. Please use different details.',
  422: 'Some of the submitted details are invalid.',
  429: 'Too many attempts. Please wait a moment and try again.',
  500: 'The server ran into a problem. Please try again shortly.',
  502: 'The server is temporarily unavailable. Please try again shortly.',
  503: 'The service is temporarily unavailable. Please try again shortly.',
};

/**
 * Converts any axios/network failure into a friendly, human-readable
 * ApiError that surfaces the backend's real message and validation details.
 */
export function normalizeApiError(error) {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      const { status, data } = error.response;
      const payload = data && typeof data === 'object' ? data : {};

      let message = payload.error || payload.message || '';
      const detailText = formatValidationDetails(payload.details);
      if (detailText) {
        message = message ? `${message}: ${detailText}` : detailText;
      }

      if (!message) {
        message =
          STATUS_FALLBACKS[status] ||
          `Request failed with status ${status}. Please try again.`;
      }

      return new ApiError(message, { status, details: payload.details ?? null });
    }

    if (error.code === 'ECONNABORTED') {
      return new ApiError(
        'The request timed out. Please check your connection and try again.'
      );
    }

    return new ApiError(
      `Cannot reach the CivicTrack server at ${API_BASE_URL}. Please make sure the backend is running.`
    );
  }

  return new ApiError(error?.message || 'Something went wrong. Please try again.');
}

async function call(promise) {
  try {
    const response = await promise;
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const api = {
  // Auth
  register: (username, email, password) =>
    call(http.post('/auth/register', { username, email, password })),

  login: (email, password) =>
    call(http.post('/auth/login', { email, password })),

  getProfile: (token) =>
    call(http.get('/auth/me', { headers: authHeaders(token) })),

  updateProfile: (token, payload) =>
    call(http.patch('/auth/me', payload, { headers: authHeaders(token) })),

  // Public grievance board (no auth required)
  getPublicComplaints: async () => {
    const data = await call(http.get('/complaints/public'));
    return data.complaints || [];
  },

  getPublicComplaintDetails: (id) =>
    call(http.get(`/complaints/public/${id}`)),

  // Complaints
  getMyComplaints: async (token) => {
    const data = await call(
      http.get('/complaints/mine', { headers: authHeaders(token) })
    );
    return data.complaints || [];
  },

  submitComplaint: (token, complaintData) =>
    call(
      http.post('/complaints', complaintData, { headers: authHeaders(token) })
    ),

  getComplaintDetails: (token, id) =>
    call(http.get(`/complaints/${id}`, { headers: authHeaders(token) })),

  submitReview: (token, id, reviewData) =>
    call(
      http.post(`/complaints/${id}/review`, reviewData, {
        headers: authHeaders(token),
      })
    ),

  // Official operations
  updateComplaintStatus: (token, id, status, remarks) =>
    call(
      http.patch(
        `/complaints/${id}/status`,
        { status, remarks },
        { headers: authHeaders(token) }
      )
    ),

  forwardComplaint: (token, id, departmentId, reason) =>
    call(
      http.post(
        `/complaints/${id}/forward`,
        { department_id: Number(departmentId), reason },
        { headers: authHeaders(token) }
      )
    ),

  // System Administrator
  getAdminComplaints: (token) =>
    call(http.get('/admin/complaints', { headers: authHeaders(token) })),

  updateAdminComplaint: (token, id, payload) =>
    call(
      http.patch(`/admin/complaints/${id}`, payload, {
        headers: authHeaders(token),
      })
    ),

  getAdminUsers: (token) =>
    call(http.get('/admin/users', { headers: authHeaders(token) })),

  updateAdminUser: (token, id, payload) =>
    call(
      http.patch(`/admin/users/${id}`, payload, {
        headers: authHeaders(token),
      })
    ),

  getAdminPerformance: (token) =>
    call(http.get('/admin/performance', { headers: authHeaders(token) })),

  // Performance (public)
  getCityPerformance: () => call(http.get('/performance/city')),

  getDepartmentPerformance: async () => {
    const data = await call(http.get('/performance/departments'));
    return data.departments || [];
  },
};
