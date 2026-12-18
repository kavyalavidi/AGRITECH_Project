import api from './api';

export async function placeOrderRequest(payload) {
  const response = await api.post('/orders', payload);
  return response.data;
}

export async function getMyOrdersRequest() {
  const response = await api.get('/orders/my');
  return response.data;
}

export async function getMyOrderByIdRequest(id) {
  const response = await api.get(`/orders/${id}`);
  return response.data;
}

export async function cancelMyOrderRequest(id) {
  const response = await api.patch(`/orders/${id}/cancel`);
  return response.data;
}
