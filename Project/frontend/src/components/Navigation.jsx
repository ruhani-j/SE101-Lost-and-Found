/**
 * Navigation Component
 * Sprint 1: Full-Stack Project Structure & Front-End Navigation
 * 
 * Provides navigation bar with links to all primary pages.
 * Responsive design that works on desktop and mobile.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 1
 */

import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Navigation.css'

function Navigation() {
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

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
      </ul>
    </nav>
  )
}

export default Navigation

