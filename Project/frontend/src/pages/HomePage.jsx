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

import React from 'react'
import { Link } from 'react-router-dom'
import './HomePage.css'

function HomePage() {
  return (
    <div className="home-page">
      <section className="hero">
        <h1>UW Lost & Found</h1>
        <p className="subtitle">
          Centralized lost-and-found service for the University of Waterloo
        </p>
        <div className="hero-actions">
          <Link to="/lost-items" className="btn btn-primary">
            Browse Lost Items
          </Link>
          <Link to="/login" className="btn btn-secondary">
            Login
          </Link>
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

