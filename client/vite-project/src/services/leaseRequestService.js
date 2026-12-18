import api from './api';

export async function createLeaseRequest(payload) {
  const response = await api.post('/lease-requests', payload);
  return response.data;
}

export async function getMyLeaseRequests() {
  const response = await api.get('/lease-requests/my');
  return response.data;
}

export async function getLandownerLeaseRequests(status = 'all') {
  const params = {};
  if (status && status !== 'all') params.status = status;
  const response = await api.get('/lease-requests/landowner', { params });
  return response.data;
}

export async function updateLeaseRequestStatus(id, payload) {
  const response = await api.patch(`/lease-requests/${id}/status`, payload);
  return response.data;
}
