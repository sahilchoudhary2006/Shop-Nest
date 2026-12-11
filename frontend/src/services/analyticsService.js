import api from './api';

export async function getAdminStats() {
  const { data } = await api.get('/analytics');
  return data;
}
