import api from './api';

export async function getAvailableCoupons() {
  const { data } = await api.get('/coupons');
  return Array.isArray(data) ? data : [];
}

export async function validateCoupon({ code, products }) {
  const { data } = await api.post('/coupons/validate', { code, products });
  return data;
}
