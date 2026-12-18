import api from './api';

export async function getFarmerProfileRequest() {
  const response = await api.get('/farmer/profile');
  return response.data;
}

export async function createFarmerProfileRequest(payload) {
  const response = await api.post('/farmer/profile', payload);
  return response.data;
}

export async function updateFarmerProfileRequest(payload) {
  const response = await api.put('/farmer/profile', payload);
  return response.data;
}
