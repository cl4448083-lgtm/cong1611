const API_URL = import.meta.env.VITE_API_URL || "/api";

// Helper to get auth token
export const getToken = () => localStorage.getItem("mn_token");
export const setToken = (token) => localStorage.setItem("mn_token", token);
export const removeToken = () => localStorage.removeItem("mn_token");

// Base fetch wrapper
async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.message || "Đã có lỗi xảy ra");
    error.status = res.status;
    throw error;
  }

  return data;
}

// Auth API
export const authApi = {
  login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  register: (body) => request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  google: (body) => request("/auth/google", { method: "POST", body: JSON.stringify(body) }),
  me: () => request("/auth/me"),
  changePassword: (body) => request("/auth/change-password", { method: "POST", body: JSON.stringify(body) }),
  forgotPassword: (body) => request("/auth/forgot-password", { method: "POST", body: JSON.stringify(body) }),
  resetPassword: (body) => request("/auth/reset-password", { method: "POST", body: JSON.stringify(body) }),
};

// Products API
export const productsApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/products?${qs}`);
  },
  getBySlug: (slug) => request(`/products/slug/${slug}`),
  getById: (id) => request(`/products/${id}`),
  suggestions: (q) => request(`/products/search/suggestions?q=${q}`),
  aiSearch: (q) => request(`/products/search/ai?q=${encodeURIComponent(q)}`),
  create: (body) => request("/products", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request(`/products/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id) => request(`/products/${id}`, { method: "DELETE" }),
  duplicate: (id) => request(`/products/${id}/duplicate`, { method: "POST" }),
  bulk: (body) => request("/products/bulk", { method: "POST", body: JSON.stringify(body) }),
};

// Categories API
export const categoriesApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/categories?${qs}`);
  },
  get: (id) => request(`/categories/${id}`),
  create: (body) => request("/categories", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request(`/categories/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id) => request(`/categories/${id}`, { method: "DELETE" }),
};

// Brands API
export const brandsApi = {
  list: () => request("/brands"),
  create: (body) => request("/brands", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request(`/brands/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id) => request(`/brands/${id}`, { method: "DELETE" }),
};

// Cart API
export const cartApi = {
  get: () => request("/cart"),
  add: (body) => request("/cart/add", { method: "POST", body: JSON.stringify(body) }),
  updateQty: (itemId, quantity) =>
    request(`/cart/item/${itemId}`, { method: "PUT", body: JSON.stringify({ quantity }) }),
  remove: (itemId) => request(`/cart/item/${itemId}`, { method: "DELETE" }),
  toggleSave: (itemId) => request(`/cart/item/${itemId}/save`, { method: "POST" }),
  clear: () => request("/cart/clear", { method: "DELETE" }),
  applyCoupon: (code) => request("/cart/apply-coupon", { method: "POST", body: JSON.stringify({ code }) }),
  removeCoupon: () => request("/cart/coupon", { method: "DELETE" }),
};

// Wishlist API
export const wishlistApi = {
  get: () => request("/wishlist"),
  add: (body) => request("/wishlist/add", { method: "POST", body: JSON.stringify(body) }),
  remove: (itemId) => request(`/wishlist/item/${itemId}`, { method: "DELETE" }),
  removeByProduct: (productId) => request(`/wishlist/product/${productId}`, { method: "DELETE" }),
  moveToCart: (itemId) => request(`/wishlist/move-to-cart/${itemId}`, { method: "POST" }),
  clear: () => request("/wishlist/clear", { method: "DELETE" }),
};

// Orders API
export const ordersApi = {
  create: (body) => request("/orders", { method: "POST", body: JSON.stringify(body) }),
  mine: () => request("/orders/my-orders"),
  get: (id) => request(`/orders/${id}`),
  cancel: (id, reason) => request(`/orders/${id}/cancel`, { method: "POST", body: JSON.stringify({ reason }) }),
  track: (body) => request("/orders/track", { method: "POST", body: JSON.stringify(body) }),
};

// Reviews API
export const reviewsApi = {
  list: (productId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/reviews/product/${productId}?${qs}`);
  },
  create: (body) => request("/reviews", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request(`/reviews/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id) => request(`/reviews/${id}`, { method: "DELETE" }),
};

// Coupons API
export const couponsApi = {
  list: () => request("/coupons"),
  active: () => request("/coupons/active"),
  verify: (body) => request("/coupons/verify", { method: "POST", body: JSON.stringify(body) }),
  create: (body) => request("/coupons", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request(`/coupons/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id) => request(`/coupons/${id}`, { method: "DELETE" }),
};

// Collections API
export const collectionsApi = {
  list: () => request("/collections"),
  get: (slug) => request(`/collections/${slug}`),
  create: (body) => request("/collections", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request(`/collections/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id) => request(`/collections/${id}`, { method: "DELETE" }),
};

// Upload API
export const uploadApi = {
  image: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request("/upload/image", {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" },
    });
  },
  images: (files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    return request("/upload/images", {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" },
    });
  },
  video: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request("/upload/video", {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" },
    });
  },
  camera: (dataUrl) =>
    request("/upload/camera", { method: "POST", body: JSON.stringify({ dataUrl }) }),
  delete: (url) => request("/upload/file", { method: "DELETE", body: JSON.stringify({ url }) }),
  media: (type) => request(`/upload/media?type=${type || "all"}`),
};

// Settings API
export const settingsApi = {
  public: () => request("/settings/public"),
  all: () => request("/settings"),
  update: (key, value) => request(`/settings/${key}`, { method: "PUT", body: JSON.stringify({ value }) }),
  updateMany: (body) => request("/settings", { method: "PATCH", body: JSON.stringify(body) }),
};

// Newsletter API
export const newsletterApi = {
  subscribe: (email) => request("/newsletter/subscribe", { method: "POST", body: JSON.stringify({ email }) }),
  subscribers: () => request("/newsletter/subscribers"),
};

// Search API
export const searchApi = {
  search: (q) => request(`/search?q=${encodeURIComponent(q)}`),
  suggest: (q) => request(`/search/suggest?q=${encodeURIComponent(q)}`),
};

// Notifications API
export const notificationsApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/notifications?${qs}`);
  },
  admin: () => request("/notifications/admin"),
  markRead: (id) => request(`/notifications/${id}/read`, { method: "PATCH" }),
  markAllRead: () => request("/notifications/read-all", { method: "PATCH" }),
  delete: (id) => request(`/notifications/${id}`, { method: "DELETE" }),
};

// Users API
export const usersApi = {
  profile: () => request("/users/profile"),
  updateProfile: (body) => request("/users/profile", { method: "PUT", body: JSON.stringify(body) }),
  addresses: () => request("/users/addresses"),
  addAddress: (body) => request("/users/addresses", { method: "POST", body: JSON.stringify(body) }),
  updateAddress: (id, body) => request(`/users/addresses/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteAddress: (id) => request(`/users/addresses/${id}`, { method: "DELETE" }),
  recentlyViewed: () => request("/users/recently-viewed"),
  addRecentlyViewed: (productId) =>
    request("/users/recently-viewed", { method: "POST", body: JSON.stringify({ productId }) }),
};

// Admin API
export const adminApi = {
  orders: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/orders?${qs}`);
  },
  order: (id) => request(`/admin/orders/${id}`),
  updateOrderStatus: (id, body) =>
    request(`/admin/orders/${id}/status`, { method: "PATCH", body: JSON.stringify(body) }),
  updatePaymentStatus: (id, body) =>
    request(`/admin/orders/${id}/payment`, { method: "PATCH", body: JSON.stringify(body) }),
  customers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/customers?${qs}`);
  },
  customer: (id) => request(`/admin/customers/${id}`),
  toggleCustomer: (id) => request(`/admin/customers/${id}/toggle`, { method: "PATCH" }),
  reviews: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/reviews?${qs}`);
  },
  toggleReview: (id) => request(`/admin/reviews/${id}/toggle`, { method: "PATCH" }),
  deleteReview: (id) => request(`/admin/reviews/${id}`, { method: "DELETE" }),
  products: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/products?${qs}`);
  },
  coupons: () => request("/admin/coupons"),
  newsletter: () => request("/admin/newsletter"),
  media: () => request("/admin/media"),
};

// Analytics API
export const analyticsApi = {
  dashboard: (filter = "30days") => request(`/analytics/dashboard?filter=${filter}`),
  categories: () => request("/analytics/categories"),
  recentOrders: () => request("/analytics/recent-orders"),
};

// AI API
export const aiApi = {
  stylist: (body) => request("/ai/stylist", { method: "POST", body: JSON.stringify(body) }),
  search: (q) => request(`/ai/search?q=${encodeURIComponent(q)}`),
  outfit: (body) => request("/ai/outfit", { method: "POST", body: JSON.stringify(body) }),
};

export default request;
