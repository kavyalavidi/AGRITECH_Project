import api from './api';

export async function createComplaintRequest(payload) {
  const response = await api.post('/complaints', payload);
  return response.data;
}

export async function getMyComplaintsRequest() {
  const response = await api.get('/complaints/my');
  return response.data;
}

export async function getAdminComplaintsRequest({
  status = 'all',
  category = 'all',
  search = '',
} = {}) {
  const params = {};
  if (status && status !== 'all') params.status = status;
  if (category && category !== 'all') params.category = category;
  if (search.trim()) params.search = search.trim();

  const response = await api.get('/complaints', { params });
  return response.data;
}

export async function updateComplaintStatusRequest(id, payload) {
  const response = await api.patch(`/complaints/${id}/status`, payload);
  return response.data;
}
