/**
 * Lost Items Page Component
 * Sprint 2: Create Display of Lost Items
 * 
 * Displays a list of lost items fetched from the backend API.
 * Only accessible to authenticated students and staff.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 2
 */

import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { itemsAPI, authAPI } from '../services/api'
import ItemCard from '../components/ItemCard'
import './LostItemsPage.css'

function LostItemsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const navigate = useNavigate()

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await authAPI.verifySession()
        if (response.valid) {
          setIsAuthenticated(true)
          fetchItems()
        } else {
          navigate('/login')
        }
      } catch (err) {
        console.error('Authentication check failed:', err)
        navigate('/login')
      }
    }

    checkAuth()
  }, [navigate])

  // Fetch items from API
  const fetchItems = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await itemsAPI.getAllItems()
      setItems(data.items || [])
    } catch (err) {
      console.error('Error fetching items:', err)
      if (err.response?.status === 401) {
        navigate('/login')
      } else {
        setError('Failed to load items. Please try again later.')
      }
    } finally {
      setLoading(false)
    }
  }

  // Don't render until auth check is complete
  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="lost-items-page">
      <h1>Lost Items</h1>
      <p className="page-description">
        Browse all lost items from SLC, PAC, and CIF desks.
      </p>

      {loading && (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading items...</p>
        </div>
      )}

      {error && (
        <div className="error-state">
          <p className="error-message">{error}</p>
          <button onClick={fetchItems} className="retry-button">
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h2>No Lost Items Found</h2>
          <p>There are currently no lost items in the system.</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className="items-header">
            <h2>Items ({items.length})</h2>
            <p className="items-note">
              Filter options will be implemented in a future sprint.
            </p>
          </div>
          <div className="items-grid">
            {items.map((item) => (
              <ItemCard key={item.item_id} item={item} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default LostItemsPage

