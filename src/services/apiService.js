import axios from 'axios';

// Base URL untuk Laravel API
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

// Fungsi bantu untuk token - gunakan key yang konsisten
const TOKEN_KEY = 'token';

const getToken = () => localStorage.getItem(TOKEN_KEY);
const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
const removeToken = () => localStorage.removeItem(TOKEN_KEY);

// Create axios instance
export const apiService = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Interceptor request: tambah Authorization
apiService.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor response: handle 401
apiService.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      removeToken();
      delete apiService.defaults.headers.common['Authorization'];

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

//
// ================== API GROUPS ==================
//

// Auth API
export const authAPI = {
  login: async (credentials) => {
    const response = await apiService.post('/auth/login', credentials);
    const token = response.data?.data?.access_token;
    if (token) setToken(token);
    return response;
  },
  logout: async () => {
    try {
      await apiService.post('/auth/logout');
    } finally {
      removeToken();
    }
  },
  me: () => apiService.get('/auth/me'),
  refresh: () => apiService.post('/auth/refresh'),
  register: (data) => apiService.post('/auth/register', data),
};

// Product API
export const productAPI = {
  getAll: (params = {}) => apiService.get('/products', { params }),
  getById: (id) => apiService.get(`/products/${id}`),
  create: (data) => apiService.post('/products', data),
  update: (id, data) => apiService.put(`/products/${id}`, data),
  delete: (id) => apiService.delete(`/products/${id}`),
  search: (query) => apiService.get(`/products/search/${query}`),
  duplicate: (id) => apiService.post(`/products/${id}/duplicate`),
  toggleStatus: (id) => apiService.patch(`/products/${id}/toggle-status`),
  getVariants: (id) => apiService.get(`/products/${id}/variants`),
};

// Product Variants API
export const variantAPI = {
  getAll: (params = {}) => apiService.get('/product-variants', { params }),
  getById: (id) => apiService.get(`/product-variants/${id}`),
  create: (data) => apiService.post('/product-variants', data),
  update: (id, data) => apiService.put(`/product-variants/${id}`, data),
  delete: (id) => apiService.delete(`/product-variants/${id}`),
  lowStock: () => apiService.get('/product-variants/low-stock'),
  outOfStock: () => apiService.get('/product-variants/out-of-stock'),
  stockMovements: (id) => apiService.get(`/product-variants/${id}/stock-movements`),
  toggleStatus: (id) => apiService.patch(`/product-variants/${id}/toggle-status`),
};

// Stock API
export const stockAPI = {
  alerts: () => apiService.get('/stock/alerts'),
  current: () => apiService.get('/stock/current'),
  expired: () => apiService.get('/stock/expired'),
  expiring: () => apiService.get('/stock/expiring'),
  in: (data) => apiService.post('/stock/in', data),
  adjustment: (data) => apiService.post('/stock/adjustment', data),
  bulkAdjustment: (data) => apiService.post('/stock/bulk-adjustment', data),
  movements: () => apiService.get('/stock/movements'),
  showMovement: (id) => apiService.get(`/stock/movements/${id}`),
  deleteMovement: (id) => apiService.delete(`/stock/movements/${id}`),
};

// Notification API
export const notificationAPI = {
  getAll: () => apiService.get('/notifications'),
  getCount: () => apiService.get('/notifications/count'),
  markAllRead: () => apiService.patch('/notifications/mark-all-read'),
  markAsRead: (id) => apiService.patch(`/notifications/${id}/read`),
  delete: (id) => apiService.delete(`/notifications/${id}`),
};

// Dashboard API
export const dashboardAPI = {
  summary: () => apiService.get('/dashboard/summary'),
  salesChart: () => apiService.get('/dashboard/sales-chart'),
  topProducts: () => apiService.get('/dashboard/top-products'),
  activities: () => apiService.get('/dashboard/recent-activities'),
};

// Reports API
export const reportAPI = {
  bestSelling: () => apiService.get('/reports/best-selling'),
  cashierPerformance: () => apiService.get('/reports/cashier-performance'),
  expiryReport: () => apiService.get('/reports/expiry-report'),
  inventoryMovements: () => apiService.get('/reports/inventory-movements'),
  lowStockHistory: () => apiService.get('/reports/low-stock-history'),
  profitLoss: () => apiService.get('/reports/profit-loss'),
  sales: () => apiService.get('/reports/sales'),
  stockValuation: () => apiService.get('/reports/stock-valuation'),
};

// Sales API
export const salesAPI = {
  getAll: () => apiService.get('/sales'),
  getById: (id) => apiService.get(`/sales/${id}`),
  create: (data) => apiService.post('/sales', data),
  update: (id, data) => apiService.put(`/sales/${id}`, data),
  delete: (id) => apiService.delete(`/sales/${id}`),
  cancel: (id) => apiService.post(`/sales/${id}/cancel`),
  receipt: (id) => apiService.get(`/sales/${id}/receipt`),
  invoice: (invoice) => apiService.get(`/sales/invoice/${invoice}`),
  dailySummary: (date) => apiService.get(`/sales/daily-summary/${date ?? ''}`),
};

// Category API
export const categoryAPI = {
  getAll: () => apiService.get('/categories'),
  getById: (id) => apiService.get(`/categories/${id}`),
  create: (data) => apiService.post('/categories', data),
  update: (id, data) => apiService.put(`/categories/${id}`, data),
  delete: (id) => apiService.delete(`/categories/${id}`),
  products: (id) => apiService.get(`/categories/${id}/products`),
};

// Supplier API
export const supplierAPI = {
  getAll: () => apiService.get('/suppliers'),
  getById: (id) => apiService.get(`/suppliers/${id}`),
  create: (data) => apiService.post('/suppliers', data),
  update: (id, data) => apiService.put(`/suppliers/${id}`, data),
  delete: (id) => apiService.delete(`/suppliers/${id}`),
  stockMovements: (id) => apiService.get(`/suppliers/${id}/stock-movements`),
  toggleStatus: (id) => apiService.patch(`/suppliers/${id}/toggle-status`),
};

// User API
export const userAPI = {
  getAll: () => apiService.get('/users'),
  getById: (id) => apiService.get(`/users/${id}`),
  create: (data) => apiService.post('/users', data),
  update: (id, data) => apiService.put(`/users/${id}`, data),
  delete: (id) => apiService.delete(`/users/${id}`),
  toggleStatus: (id) => apiService.patch(`/users/${id}/toggle-status`),
  resetPassword: (id, data) => apiService.patch(`/users/${id}/reset-password`, data),
};

// POS API
export const posAPI = {
  searchProduct: (query) => apiService.get(`/pos/search-product/${query}`),
  recentSales: () => apiService.get('/pos/recent-sales'),
  quickSale: (data) => apiService.post('/pos/quick-sale', data),
  popularProducts: () => apiService.get('/pos/popular-products'),
  sessionInfo: () => apiService.get('/pos/session-info'),
};

// Utils API
export const utilsAPI = {
  appInfo: () => apiService.get('/utils/app-info'),
  permissions: () => apiService.get('/utils/permissions'),
};
// Barcode API
export const barcodeAPI = {
  bulkGenerate: (data) => apiService.post('/barcode/bulk-generate', data),
  generate: (data) => apiService.post('/barcode/generate', data),
  validate: (data) => apiService.post('/barcode/validate', data),
  findByCode: (code) => apiService.get(`/barcode/${code}`),
  print: (variantId) => `${BASE_URL}/barcode/print/${variantId}`, // URL langsung buat print
};
