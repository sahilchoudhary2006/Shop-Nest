import api from './api';

const CACHE_TTL_MS = 15000;
let cachedProducts = null;
let cacheTimestamp = 0;
let inFlightProductsPromise = null;

export function invalidateProductsCache() {
  cachedProducts = null;
  cacheTimestamp = 0;
}

export async function getProducts({ force = false } = {}) {
  const now = Date.now();
  if (!force && cachedProducts && now - cacheTimestamp < CACHE_TTL_MS) {
    return cachedProducts;
  }

  if (inFlightProductsPromise) {
    return inFlightProductsPromise;
  }

  inFlightProductsPromise = api
    .get('/products')
    .then(({ data }) => {
      const list = Array.isArray(data) ? data : [];
      cachedProducts = list;
      cacheTimestamp = Date.now();
      return list;
    })
    .finally(() => {
      inFlightProductsPromise = null;
    });

  return inFlightProductsPromise;
}

export async function getProductById(id) {
  const { data } = await api.get(`/products/${id}`);
  return data;
}

export async function createProduct(formData) {
  const { data } = await api.post('/products', formData);
  invalidateProductsCache();
  return data;
}

export async function updateProduct(id, formData) {
  const { data } = await api.put(`/products/${id}`, formData);
  invalidateProductsCache();
  return data;
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`);
  invalidateProductsCache();
  return data;
}
