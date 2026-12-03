const API_BASE_URL = 'http://localhost:5000/api';

const getHeaders = (token) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  async register(username, email, password) {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ username, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    return data;
  },

  async login(email, password) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    return data;
  },

  async getMyComplaints(token) {
    const res = await fetch(`${API_BASE_URL}/complaints/mine`, {
      method: 'GET',
      headers: getHeaders(token),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch complaints');
    return data.complaints;
  },

  async submitComplaint(token, complaintData) {
    const res = await fetch(`${API_BASE_URL}/complaints`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(complaintData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to submit complaint');
    return data;
  },

  async getComplaintDetails(token, id) {
    const res = await fetch(`${API_BASE_URL}/complaints/${id}`, {
      method: 'GET',
      headers: getHeaders(token),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch complaint details');
    return data;
  },

  async submitReview(token, id, reviewData) {
    const res = await fetch(`${API_BASE_URL}/complaints/${id}/review`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(reviewData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to submit review');
    return data;
  },

  async updateComplaintStatus(token, id, status, remarks) {
    const res = await fetch(`${API_BASE_URL}/complaints/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(token),
      body: JSON.stringify({ status, remarks }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update status');
    return data;
  },

  async forwardComplaint(token, id, departmentId, reason) {
    const res = await fetch(`${API_BASE_URL}/complaints/${id}/forward`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({ department_id: parseInt(departmentId), reason }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to forward complaint');
    return data;
  }
};
