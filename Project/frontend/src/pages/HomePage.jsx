/**
 * Home Page Component
 * Sprint 1: Full-Stack Project Structure & Front-End Navigation
 * 
 * Landing page for the UW Lost-and-Found application.
 * Provides overview and quick access to key features.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 1
 */

import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import './HomePage.css'

function HomePage() {
  const navigate = useNavigate()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userRole, setUserRole] = useState(null)

  // Check if user is authenticated and redirect to their dashboard
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await authAPI.verifySession()
        if (response.valid) {
          setIsAuthenticated(true)
          const userResponse = await authAPI.getCurrentUser()
          setUserRole(userResponse.role)
        }
      } catch (err) {
        // Not authenticated - stay on home page
        setIsAuthenticated(false)
      }
    }
    checkAuth()
  }, [])

  const handleViewItems = () => {
    if (isAuthenticated) {
      if (userRole === 'staff') {
        navigate('/staff/dashboard')
      } else {
        navigate('/student/dashboard')
      }
    } else {
      navigate('/login')
    }
  }
  return (
    <div className="home-page">
      <section className="hero">
        <h1>UW Lost & Found</h1>
        <p className="subtitle">
          Centralized lost-and-found service for the University of Waterloo
        </p>
        <div className="hero-actions">
          {isAuthenticated ? (
            <button onClick={handleViewItems} className="btn btn-primary">
              Go to Dashboard
            </button>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary">
                Get Started
              </Link>
              <Link to="/signup" className="btn btn-secondary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="features">
        <h2>How It Works</h2>
        <div className="feature-grid">
          <div className="feature-card">
            <h3>Browse Items</h3>
            <p>
              Search through all lost items from SLC, PAC, and CIF desks
              in one centralized location.
            </p>
          </div>
          <div className="feature-card">
            <h3>Claim Items</h3>
            <p>
              Securely claim your lost items with proper identification
              verification.
            </p>
          </div>
          <div className="feature-card">
            <h3>Staff Portal</h3>
            <p>
              Desk staff can easily add and manage found items with photos
              and descriptions.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage

