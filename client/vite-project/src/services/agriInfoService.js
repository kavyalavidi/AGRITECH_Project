import api from './api';

export async function getAgriInfoRequest({
  section = 'crops',
  category = '',
  search = '',
} = {}) {
  const params = {};
  if (section) params.section = section;
  if (category && category !== 'All') params.category = category;
  if (search.trim()) params.search = search.trim();

  const response = await api.get('/agri-info', { params });
  return response.data;
}

export async function getCropRecommendationsRequest({
  season = '',
  soilType = '',
  water = '',
} = {}) {
  const params = {};
  if (season) params.season = season;
  if (soilType) params.soilType = soilType;
  if (water) params.water = water;

  const response = await api.get('/agri-info/recommendations', { params });
  return response.data;
}
