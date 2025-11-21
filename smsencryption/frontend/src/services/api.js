import axios from 'axios'

const API_BASE = '/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add auth token to requests
api.setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete api.defaults.headers.common['Authorization']
  }
}

// Request interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth and redirect to login
      sessionStorage.removeItem('sms_user')
      sessionStorage.removeItem('sms_token')
      api.setAuthToken(null)
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data)
}

// SMS API
export const smsAPI = {
  send: (data) => api.post('/sms/send', data),
  getMessages: () => api.get('/sms/messages'),
  getReceivedMessages: () => api.get('/sms/messages/received'),
  getMessage: (id) => api.get(`/sms/messages/${id}`),
  updateStatus: (id, status) => api.post(`/sms/messages/${id}/status?status=${status}`),
  decryptMessage: (id, key) => api.post(`/sms/messages/${id}/decrypt`, { key })
}

// Encryption API
export const encryptionAPI = {
  encrypt: (data) => api.post('/encryption/encrypt', data),
  decrypt: (data) => api.post('/encryption/decrypt', data),
  generateKey: (data) => api.post('/encryption/keys/generate', data),
  getKeys: () => api.get('/encryption/keys'),
  getActiveKeys: () => api.get('/encryption/keys/active'),
  deactivateKey: (keyId) => api.put(`/encryption/keys/${keyId}/deactivate`)
}

// Admin API
export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getUser: (userId) => api.get(`/admin/users/${userId}`),
  manageUser: (data) => api.post('/admin/users/manage', data),
  getStats: () => api.get('/admin/stats'),
  getActivityLogs: () => api.get('/admin/activity-logs'),
  getSuspiciousUsers: () => api.get('/admin/suspicious-users')
}

// Report API
export const reportAPI = {
  createReport: (data) => api.post('/reports/create', data),
  getPendingReports: () => api.get('/reports/pending'),
  getAllReports: () => api.get('/reports/all'),
  resolveReport: (reportId, action) => api.post(`/reports/${reportId}/resolve?action=${action}`)
}

export default api

