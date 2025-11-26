/**
 * API Service
 * Sprint 2: Create Display of Lost Items
 * 
 * Handles all API calls to the backend.
 * Includes authentication and error handling.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 2
 */

import axios from 'axios'

// Use relative URLs so Vite proxy handles the routing
// This works whether backend is on same origin or proxied
const API_BASE_URL = ''

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Include cookies for session management
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor (can add auth tokens here if needed)
api.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't redirect on 401 for login/register endpoints - let them handle their own errors
    if (error.response?.status === 401) {
      const url = error.config?.url || ''
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        // Unauthorized - redirect to login (except for login/register pages)
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

/**
 * Items API
 */
export const itemsAPI = {
  /**
   * Get all lost items
   * @returns {Promise} Array of items
   */
  getAllItems: async () => {
    const response = await api.get('/api/items')
    return response.data
  },

  /**
   * Create a new item (staff only)
   * @param {Object} itemData - Item data
   * @returns {Promise} Created item
   */
  createItem: async (itemData) => {
    const response = await api.post('/api/items', itemData)
    return response.data
  },
}

/**
 * Authentication API
 */
export const authAPI = {
  /**
   * Login with email and password
   * @param {string} email - User email (@uwaterloo.ca)
   * @param {string} password - User password
   * @returns {Promise} User information and session
   */
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },

  /**
   * Register a new user
   * @param {Object} userData - Registration data
   * @returns {Promise} User information
   */
  register: async (userData) => {
    const response = await api.post('/auth/register', userData)
    return response.data
  },

  /**
   * Logout current user
   * @returns {Promise} Logout confirmation
   */
  logout: async () => {
    const response = await api.post('/auth/logout')
    return response.data
  },

  /**
   * Verify current session
   * @returns {Promise} User information if authenticated
   */
  verifySession: async () => {
    const response = await api.get('/auth/verify-session')
    return response.data
  },

  /**
   * Get current user
   * @returns {Promise} Current user information
   */
  getCurrentUser: async () => {
    const response = await api.get('/auth/me')
    return response.data
  },
}

export default api

