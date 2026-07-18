import axios from 'axios';

const API_BASE = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export const healthCheck = () => axios.get('http://127.0.0.1:8000/health');

export const getProducts = () => api.get('/products').then((r) => r.data);
export const getProduct = (id) => api.get(`/products/${id}`).then((r) => r.data);
export const createProduct = (data) => api.post('/products', data).then((r) => r.data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data).then((r) => r.data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);

export const getSuppliers = () => api.get('/suppliers').then((r) => r.data);
export const createSupplier = (data) => api.post('/suppliers', data).then((r) => r.data);
export const updateSupplier = (id, data) => api.put(`/suppliers/${id}`, data).then((r) => r.data);
export const deleteSupplier = (id) => api.delete(`/suppliers/${id}`);

export const getInventory = () => api.get('/inventory').then((r) => r.data);
export const updateInventory = (productId, data) =>
  api.patch(`/inventory/${productId}`, data).then((r) => r.data);

export const getSales = (productId) =>
  api.get('/sales', { params: productId ? { product_id: productId } : {} }).then((r) => r.data);
export const recordSale = (data) => api.post('/sales', data).then((r) => r.data);

export const getReorderPoints = () => api.get('/analytics/reorder-point').then((r) => r.data);
export const getReorderPoint = (productId) =>
  api.get(`/analytics/reorder-point/${productId}`).then((r) => r.data);
export const getForecast = (productId, periods = 4) =>
  api.get(`/analytics/forecast/${productId}`, { params: { periods } }).then((r) => r.data);
export const getSupplierRecommendation = (productId) =>
  api.get(`/analytics/supplier-recommendation/${productId}`).then((r) => r.data);

export const getPurchaseOrders = () => api.get('/analytics/purchase-orders').then((r) => r.data);
export const createPurchaseOrder = (data) =>
  api.post('/analytics/purchase-orders', data).then((r) => r.data);
export const generatePurchaseOrders = (data) =>
  api.post('/analytics/purchase-orders/generate', data).then((r) => r.data);
export const approvePurchaseOrder = (id) =>
  api.patch(`/analytics/purchase-orders/${id}/approve`).then((r) => r.data);
export const rejectPurchaseOrder = (id, reason) =>
  api.patch(`/analytics/purchase-orders/${id}/reject`, { reason }).then((r) => r.data);

export default api;
