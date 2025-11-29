/**
 * Navigation Component
 * Sprint 3: Item Claiming UI (Front-End)
 * 
 * Provides navigation bar with links to all primary pages.
 * Shows Staff Dashboard link for staff and My Claims link for students.
 * Responsive design that works on desktop and mobile.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 3
 */

import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import './Navigation.css'

function Navigation() {
  const location = useLocation()
  const navigate = useNavigate()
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

  const handleLogout = async () => {
    try {
      await authAPI.logout()
      setIsAuthenticated(false)
      setIsStaff(false)
      navigate('/login')
      // Force page reload to clear all state
      window.location.href = '/login'
    } catch (err) {
      console.error('Logout error:', err)
      // Still navigate to login even if logout fails
      window.location.href = '/login'
    }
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
          {!isAuthenticated ? (
            <>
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
            </>
          ) : (
            <>
              <li>
                {isStaff ? (
                  <Link to="/staff/dashboard" className={isActive('/staff/dashboard')}>
                    Staff Dashboard
                  </Link>
                ) : (
                  <Link to="/student/dashboard" className={isActive('/student/dashboard')}>
                    Dashboard
                  </Link>
                )}
              </li>
              {!isStaff && (
                <li>
                  <Link to="/my-claims" className={isActive('/my-claims')}>
                    My Claims
                  </Link>
                </li>
              )}
              {isStaff && (
                <>
                  <li>
                    <Link to="/staff/claims" className={isActive('/staff/claims')}>
                      Manage Claims
                    </Link>
                  </li>
                  <li>
                    <Link to="/staff/archived" className={isActive('/staff/archived')}>
                      Archived Items
                    </Link>
                  </li>
                  <li>
                    <Link to="/staff/analytics" className={isActive('/staff/analytics')}>
                      Analytics
                    </Link>
                  </li>
                  <li>
                    <Link to="/staff/activity-log" className={isActive('/staff/activity-log')}>
                      Activity Log
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link to="/profile" className={isActive('/profile')}>
                  Profile
                </Link>
              </li>
              <li>
                <button onClick={handleLogout} className="logout-button">
                  Logout
                </button>
              </li>
            </>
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
        {!isAuthenticated ? (
          <>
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
          </>
        ) : (
          <>
            <li>
              {isStaff ? (
                <Link to="/staff/dashboard" onClick={toggleMobileMenu} className={isActive('/staff/dashboard')}>
                  Staff Dashboard
                </Link>
              ) : (
                <Link to="/student/dashboard" onClick={toggleMobileMenu} className={isActive('/student/dashboard')}>
                  Dashboard
                </Link>
              )}
            </li>
            {!isStaff && (
              <li>
                <Link to="/my-claims" onClick={toggleMobileMenu} className={isActive('/my-claims')}>
                  My Claims
                </Link>
              </li>
            )}
            {isStaff && (
              <>
                <li>
                  <Link to="/staff/claims" onClick={toggleMobileMenu} className={isActive('/staff/claims')}>
                    Manage Claims
                  </Link>
                </li>
                <li>
                  <Link to="/staff/archived" onClick={toggleMobileMenu} className={isActive('/staff/archived')}>
                    Archived Items
                  </Link>
                </li>
                <li>
                  <Link to="/staff/analytics" onClick={toggleMobileMenu} className={isActive('/staff/analytics')}>
                    Analytics
                  </Link>
                </li>
                <li>
                  <Link to="/staff/activity-log" onClick={toggleMobileMenu} className={isActive('/staff/activity-log')}>
                    Activity Log
                  </Link>
                </li>
              </>
            )}
            <li>
              <Link to="/profile" onClick={toggleMobileMenu} className={isActive('/profile')}>
                Profile
              </Link>
            </li>
            <li>
              <button onClick={() => { toggleMobileMenu(); handleLogout(); }} className="logout-button">
                Logout
              </button>
            </li>
          </>
        )}
      </ul>
    </nav>
  )
}

export default Navigation

