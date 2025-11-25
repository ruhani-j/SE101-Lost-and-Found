/**
 * Lost Items Page Component
 * Sprint 1: Full-Stack Project Structure & Front-End Navigation
 * 
 * Displays a list of lost items (placeholder content for now).
 * Will be connected to backend API in future sprints.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 1
 */

import React from 'react'
import './LostItemsPage.css'

function LostItemsPage() {
  return (
    <div className="lost-items-page">
      <h1>Lost Items</h1>
      <p className="page-description">
        Browse all lost items from SLC, PAC, and CIF desks.
      </p>

      <div className="filters-section">
        <h2>Filters</h2>
        <p className="placeholder-text">
          Filter options will be implemented in a future sprint.
        </p>
      </div>

      <div className="items-section">
        <h2>Items</h2>
        <div className="placeholder-content">
          <p>
            Lost items will be displayed here once connected to the backend API.
          </p>
          <p className="placeholder-note">
            This is placeholder content for Sprint 1. The actual item listing
            functionality will be implemented in future sprints.
          </p>
        </div>
      </div>
    </div>
  )
}

export default LostItemsPage

