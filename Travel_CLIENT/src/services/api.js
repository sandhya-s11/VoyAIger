import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('voyaiger_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('voyaiger_token');
      localStorage.removeItem('voyaiger_user');
    }
    return Promise.reject(error);
  }
);

// ===== Auth APIs =====
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.post('/auth/change-password', data),
};

// ===== Booking APIs =====
export const bookingAPI = {
  create: (data) => api.post('/bookings/create', data),
  getUserBookings: (userId) => api.get(`/bookings/user/${userId}`),
  getAll: () => api.get('/bookings/all'),
  getById: (bookingId) => api.get(`/bookings/${bookingId}`),
  cancel: (bookingId) => api.patch(`/bookings/cancel/${bookingId}`),
  delete: (id) => api.delete(`/bookings/${id}`),
};

// ===== Trip APIs =====
export const tripAPI = {
  generate: (data) => api.post('/trips/generate', data),
  getUserTrips: (userId) => api.get(`/trips/user/${userId}`),
  getAll: () => api.get('/trips/all'),
  delete: (id) => api.delete(`/trips/${id}`),
};

// ===== Review APIs =====
export const reviewAPI = {
  create: (data) => api.post('/reviews/create', data),
  getByTarget: (targetName) => api.get(`/reviews/target/${targetName}`),
  getUserReviews: (userId) => api.get(`/reviews/user/${userId}`),
  getAll: () => api.get('/reviews/all'),
};

// ===== Destination APIs =====
export const destinationAPI = {
  getAll: () => api.get('/destinations'),
  getPopular: () => api.get('/destinations/popular'),
  getByCategory: (category) => api.get(`/destinations/category/${category}`),
  search: (query) => api.get(`/destinations/search?q=${query}`),
  getById: (id) => api.get(`/destinations/${id}`),
};

// ===== Notification APIs =====
export const notificationAPI = {
  getByUser: (userId) => api.get(`/notifications/user/${userId}`),
  markRead: (id) => api.patch(`/notifications/read/${id}`),
  markAllRead: (userId) => api.patch(`/notifications/read-all/${userId}`),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// ===== Packing List API =====
export const packingAPI = {
  generate: (data) => api.post('/packing/generate', data),
};

// ===== Admin APIs =====
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
  getBookings: () => api.get('/admin/bookings'),
  getTrips: () => api.get('/admin/trips'),
  getReviews: () => api.get('/admin/reviews'),
  getDestinations: () => api.get('/admin/destinations'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
};

// ===== Live Travel APIs (Mock GDS) =====
export const liveAPI = {
  getFlights: (origin, destination, date) => api.get(`/travel/live/flights?origin=${origin}&destination=${destination}&date=${date}`),
  getHotels: (city) => api.get(`/travel/live/hotels?city=${city}`),
};

export default api;
