import api from './api';

export async function getPublicLandsRequest({
  search = '',
  soilType = '',
  waterAvailability = '',
  status = 'available',
} = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (soilType && soilType !== 'All') params.soilType = soilType;
  if (waterAvailability && waterAvailability !== 'All') {
    params.waterAvailability = waterAvailability;
  }
  if (status) params.status = status;

  const response = await api.get('/lands', { params });
  return response.data;
}

export async function getPublicLandByIdRequest(id) {
  const response = await api.get(`/lands/public/${id}`);
  return response.data;
}

export async function getMyLandsRequest() {
  const response = await api.get('/lands/my');
  return response.data;
}

export async function getLandownerLandByIdRequest(id) {
  const response = await api.get(`/lands/${id}`);
  return response.data;
}

export async function createLandRequest(formData) {
  const response = await api.post('/lands', formData);
  return response.data;
}

export async function updateLandRequest(id, formData) {
  const response = await api.put(`/lands/${id}`, formData);
  return response.data;
}

export async function deleteLandRequest(id) {
  const response = await api.delete(`/lands/${id}`);
  return response.data;
}
