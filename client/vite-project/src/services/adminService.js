import api from './api';

export async function getAdminStatsRequest() {
  const response = await api.get('/admin/stats');
  return response.data;
}

export async function getAdminUsersRequest({
  search = '',
  role = 'all',
  status = 'all',
} = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (role && role !== 'all') params.role = role;
  if (status && status !== 'all') params.status = status;
  const response = await api.get('/admin/users', { params });
  return response.data;
}

export async function updateAdminUserStatusRequest(id, isActive) {
  const response = await api.patch(`/admin/users/${id}/status`, { isActive });
  return response.data;
}

export async function getAdminProductsRequest({
  search = '',
  category = 'all',
  status = 'all',
  stock = 'all',
} = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (category && category !== 'all') params.category = category;
  if (status && status !== 'all') params.status = status;
  if (stock && stock !== 'all') params.stock = stock;
  const response = await api.get('/admin/products', { params });
  return response.data;
}

export async function updateAdminProductStatusRequest(id, status) {
  const response = await api.patch(`/admin/products/${id}/status`, {
    status,
  });
  return response.data;
}

export async function deleteAdminProductRequest(id) {
  const response = await api.delete(`/admin/products/${id}`);
  return response.data;
}

export async function getAdminLandsRequest({
  search = '',
  status = 'all',
  soilType = 'all',
} = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (status && status !== 'all') params.status = status;
  if (soilType && soilType !== 'all') params.soilType = soilType;
  const response = await api.get('/admin/lands', { params });
  return response.data;
}

export async function updateAdminLandStatusRequest(id, availabilityStatus) {
  const response = await api.patch(`/admin/lands/${id}/status`, {
    availabilityStatus,
  });
  return response.data;
}

export async function getAdminOrdersRequest({
  search = '',
  status = 'all',
} = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (status && status !== 'all') params.status = status;
  const response = await api.get('/admin/orders', { params });
  return response.data;
}

export async function updateAdminOrderStatusRequest(id, payload) {
  const response = await api.patch(`/admin/orders/${id}/status`, payload);
  return response.data;
}

export async function getAdminExpertQueriesRequest({
  status = 'all',
  category = 'all',
  search = '',
} = {}) {
  const params = {};
  if (status && status !== 'all') params.status = status;
  if (category && category !== 'all') params.category = category;
  if (search.trim()) params.search = search.trim();
  const response = await api.get('/admin/expert-queries', { params });
  return response.data;
}

export async function getAdminAgriInfoRequest({
  section = 'all',
  status = 'all',
  search = '',
} = {}) {
  const params = {};
  if (section && section !== 'all') params.section = section;
  if (status && status !== 'all') params.status = status;
  if (search.trim()) params.search = search.trim();
  const response = await api.get('/admin/agri-info', { params });
  return response.data;
}

export async function createAdminAgriInfoRequest(payload) {
  const response = await api.post('/admin/agri-info', payload);
  return response.data;
}

export async function updateAdminAgriInfoRequest(id, payload) {
  const response = await api.put(`/admin/agri-info/${id}`, payload);
  return response.data;
}

export async function updateAdminAgriInfoStatusRequest(id, isActive) {
  const response = await api.patch(`/admin/agri-info/${id}/status`, {
    isActive,
  });
  return response.data;
}

export async function deleteAdminAgriInfoRequest(id) {
  const response = await api.delete(`/admin/agri-info/${id}`);
  return response.data;
}
