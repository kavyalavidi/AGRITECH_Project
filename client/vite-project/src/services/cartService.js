import api from './api';

export async function getCartRequest() {
  const response = await api.get('/cart');
  return response.data;
}

export async function addToCartRequest({ productId, quantity = 1 }) {
  const response = await api.post('/cart', { productId, quantity });
  return response.data;
}

export async function updateCartItemRequest(productId, quantity) {
  const response = await api.put(`/cart/${productId}`, { quantity });
  return response.data;
}

export async function removeFromCartRequest(productId) {
  const response = await api.delete(`/cart/${productId}`);
  return response.data;
}

export async function clearCartRequest() {
  const response = await api.delete('/cart');
  return response.data;
}
