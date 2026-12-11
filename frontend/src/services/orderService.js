import api from './api';
import { invalidateProductsCache } from './productService';

export async function createOrder({
  products,
  address,
  paymentId,
  verificationToken,
  couponCode = null,
}) {
  const { data } = await api.post('/orders', {
    products,
    address,
    paymentId,
    verificationToken,
    couponCode,
  });
  invalidateProductsCache();
  return data;
}

export async function getMyOrders() {
  const { data } = await api.get('/orders/myorders');
  return Array.isArray(data) ? data : [];
}

export async function getAllOrders() {
  const { data } = await api.get('/orders');
  return Array.isArray(data) ? data : [];
}

export async function updateOrderStatus(orderId, status) {
  const { data } = await api.put(`/orders/${orderId}/status`, { status });
  return data;
}
