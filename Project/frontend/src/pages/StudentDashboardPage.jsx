/**
 * Student Dashboard Page Component
 * Sprint 3: Item Claiming UI (Front-End)
 * 
 * Dashboard for students to view and interact with lost items.
 * Students can browse items, claim items, and see their own claims.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 3
 * Issue: #36
 */

import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { itemsAPI, authAPI } from '../services/api'
import ItemCard from '../components/ItemCard'
import './StudentDashboardPage.css'

function StudentDashboardPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await authAPI.verifySession()
        if (response.valid) {
          setIsAuthenticated(true)
          const userResponse = await authAPI.getCurrentUser()
          setUser(userResponse)
          // Redirect staff to their dashboard
          if (userResponse.role === 'staff') {
            navigate('/staff/dashboard')
            return
          }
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
  if (!isAuthenticated || !user) {
    return null
  }

  return (
    <div className="student-dashboard-page">
      <div className="dashboard-header">
        <h1>Student Dashboard</h1>
        <p className="welcome-message">
          Welcome, {user.name}! Browse lost items below.
        </p>
      </div>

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
            <h2>Available Lost Items ({items.length})</h2>
            <p className="items-note">
              Click "Claim This Item" on unclaimed items to submit a claim. Check "My Claims" to track your submissions.
            </p>
          </div>
          <div className="items-grid">
            {items.map((item) => (
              <ItemCard 
                key={item.item_id} 
                item={item}
                showClaimButton={true}
                onClaimSuccess={fetchItems}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default StudentDashboardPage

