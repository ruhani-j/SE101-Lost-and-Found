/**
 * Navigation Component
 * Sprint 2: Updated to include Staff Dashboard link
 * 
 * Provides navigation bar with links to all primary pages.
 * Shows Staff Dashboard link only for authenticated staff members.
 * Responsive design that works on desktop and mobile.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 2
 */

import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { authAPI } from '../services/api'
import './Navigation.css'

function Navigation() {
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isStaff, setIsStaff] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Check if user is staff
  useEffect(() => {
    const checkStaffStatus = async () => {
      try {
        const response = await authAPI.verifySession()
        if (response.valid) {
          setIsAuthenticated(true)
          const userResponse = await authAPI.getCurrentUser()
          setIsStaff(userResponse.role === 'staff')
        } else {
          setIsAuthenticated(false)
          setIsStaff(false)
        }
      } catch (err) {
        setIsAuthenticated(false)
        setIsStaff(false)
      }
    }
    checkStaffStatus()
  }, [location.pathname]) // Re-check when route changes

  const isActive = (path) => {
    return location.pathname === path ? 'active' : ''
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  return (
    <nav className="navigation">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <h1>UW Lost & Found</h1>
        </Link>
        
        {/* Desktop Navigation */}
        <ul className="nav-links">
          <li>
            <Link to="/" className={isActive('/')}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/lost-items" className={isActive('/lost-items')}>
              Lost Items
            </Link>
          </li>
          <li>
            <Link to="/login" className={isActive('/login')}>
              Login
            </Link>
          </li>
          <li>
            <Link to="/signup" className={isActive('/signup')}>
              Sign Up
            </Link>
          </li>
          {isStaff && (
            <li>
              <Link to="/staff/dashboard" className={isActive('/staff/dashboard')}>
                Staff Dashboard
              </Link>
            </li>
          )}
        </ul>

        {/* Mobile Menu Button */}
        <button 
          className="mobile-menu-button"
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      {/* Mobile Navigation */}
      <ul className={`mobile-nav-links ${isMobileMenuOpen ? 'open' : ''}`}>
        <li>
          <Link to="/" onClick={toggleMobileMenu} className={isActive('/')}>
            Home
          </Link>
        </li>
        <li>
          <Link to="/lost-items" onClick={toggleMobileMenu} className={isActive('/lost-items')}>
            Lost Items
          </Link>
        </li>
        <li>
          <Link to="/login" onClick={toggleMobileMenu} className={isActive('/login')}>
            Login
          </Link>
        </li>
        <li>
          <Link to="/signup" onClick={toggleMobileMenu} className={isActive('/signup')}>
            Sign Up
          </Link>
        </li>
        {isStaff && (
          <li>
            <Link to="/staff/dashboard" onClick={toggleMobileMenu} className={isActive('/staff/dashboard')}>
              Staff Dashboard
            </Link>
          </li>
        )}
      </ul>
    </nav>
  )
}

export default Navigation

