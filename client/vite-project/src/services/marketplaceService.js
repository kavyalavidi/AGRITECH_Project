import api from './api';

export async function getMarketplaceProductsRequest({
  search = '',
  category = '',
} = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (category && category !== 'All') params.category = category;

  const response = await api.get('/products', { params });
  return response.data;
}

export async function getMarketplaceProductByIdRequest(id) {
  const response = await api.get(`/products/public/${id}`);
  return response.data;
}
