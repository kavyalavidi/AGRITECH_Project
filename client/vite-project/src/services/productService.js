import api from './api';

export async function getMyProductsRequest() {
  const response = await api.get('/products/my');
  return response.data;
}

export async function getProductByIdRequest(id) {
  const response = await api.get(`/products/${id}`);
  return response.data;
}

export async function createProductRequest(formData) {
  const response = await api.post('/products', formData);
  return response.data;
}

export async function updateProductRequest(id, formData) {
  const response = await api.put(`/products/${id}`, formData);
  return response.data;
}

export async function deleteProductRequest(id) {
  const response = await api.delete(`/products/${id}`);
  return response.data;
}
