/**
 * API Service
 * Sprint 3: Item Claiming System
 * 
 * Handles all API calls to the backend.
 * Includes authentication, items, and claims endpoints.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 3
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
    // Don't redirect on 401 - let pages handle their own auth errors
    // This prevents infinite redirect loops
    return Promise.reject(error)
  }
)

/**
 * Items API
 */
export const itemsAPI = {
  /**
   * Get all lost items (legacy - no filters)
   * @returns {Promise} Array of items
   */
  getAllItems: async () => {
    const response = await api.get('/api/items')
    return response.data
  },

  /**
   * Get items with search, filters, sorting, and pagination
   * Sprint 3: Search and Filtering
   * @param {string} queryString - Pre-built query string (e.g., "search=wallet&page=1")
   * @returns {Promise} Items and pagination data
   */
  getItems: async (queryString = '') => {
    const url = queryString ? `/api/items?${queryString}` : '/api/items'
    const response = await api.get(url)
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

  /**
   * Get archived items (staff only)
   * Sprint 3: Pickup Tracking
   * @returns {Promise} Archived items with claim details
   */
  getArchivedItems: async () => {
    const response = await api.get('/api/items/archived')
    return response.data
  },
}

/**
 * Claims API - Sprint 3
 */
export const claimsAPI = {
  /**
   * Create a new claim for an item
   * @param {Object} claimData - Claim data (item_id, verification_text, phone)
   * @returns {Promise} Created claim
   */
  createClaim: async (claimData) => {
    const response = await api.post('/api/claims', claimData)
    return response.data
  },

  /**
   * Get all claims for current user (or all claims if staff)
   * @param {Object} filters - Optional filters (status, item_id)
   * @returns {Promise} Array of claims
   */
  getClaims: async (filters = {}) => {
    const params = new URLSearchParams(filters)
    const response = await api.get(`/api/claims?${params}`)
    return response.data
  },

  /**
   * Get details of a specific claim
   * @param {number} claimId - Claim ID
   * @returns {Promise} Claim details
   */
  getClaimById: async (claimId) => {
    const response = await api.get(`/api/claims/${claimId}`)
    return response.data
  },

  /**
   * Update claim status (staff only)
   * @param {number} claimId - Claim ID
   * @param {Object} updateData - Update data (status, staff_notes)
   * @returns {Promise} Updated claim
   */
  updateClaimStatus: async (claimId, updateData) => {
    const response = await api.patch(`/api/claims/${claimId}`, updateData)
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

/**
 * Analytics API
 * Sprint 4: Analytics Dashboard
 */
export const analyticsAPI = {
  /**
   * Get comprehensive analytics dashboard data
   * Staff only
   * @returns {Promise} Analytics data including counts, charts, and recent activity
   */
  getDashboardAnalytics: async () => {
    const response = await api.get('/api/analytics/dashboard')
    return response.data
  },
}

export default api

