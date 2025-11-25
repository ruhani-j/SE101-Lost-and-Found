/**
 * Signup Page Component
 * Sprint 1: Full-Stack Project Structure & Front-End Navigation
 * 
 * Registration page for visitors.
 * Placeholder content - will be connected to registration API in future sprints.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 1
 */

import React from 'react'
import { Link } from 'react-router-dom'
import './SignupPage.css'

function SignupPage() {
  return (
    <div className="signup-page">
      <div className="signup-container">
        <h1>Sign Up</h1>
        <p className="page-description">
          Create a visitor account to claim lost items
        </p>

        <div className="signup-form-placeholder">
          <p className="placeholder-text">
            Registration form will be implemented here in a future sprint.
          </p>
          <p className="placeholder-note">
            The registration backend is already implemented (Sprint 1, Part 1).
            This form will connect to the /auth/register endpoint.
          </p>
          
          <div className="signup-info">
            <h3>Visitor Registration</h3>
            <p>
              Visitors can create accounts to browse and claim lost items.
              Students use WatIAM SSO and do not need to register.
            </p>
          </div>
        </div>

        <div className="login-link">
          <p>
            Already have an account?{' '}
            <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default SignupPage

