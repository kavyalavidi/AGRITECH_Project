import api from './api';

export async function createExpertQueryRequest(payload) {
  const response = await api.post('/expert-queries', payload);
  return response.data;
}

export async function getMyExpertQueriesRequest() {
  const response = await api.get('/expert-queries/my');
  return response.data;
}

export async function getExpertQueriesRequest({
  status = 'all',
  category = 'all',
  search = '',
} = {}) {
  const params = {};
  if (status && status !== 'all') params.status = status;
  if (category && category !== 'all') params.category = category;
  if (search.trim()) params.search = search.trim();

  const response = await api.get('/expert-queries/expert', { params });
  return response.data;
}

export async function answerExpertQueryRequest(id, answer) {
  const response = await api.patch(`/expert-queries/${id}/answer`, { answer });
  return response.data;
}
