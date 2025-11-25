/**
 * Login Page Component
 * Sprint 1: Full-Stack Project Structure & Front-End Navigation
 * 
 * Login page for students, visitors, and staff.
 * Placeholder content - will be connected to authentication API in future sprints.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 1
 */

import React from 'react'
import { Link } from 'react-router-dom'
import './LoginPage.css'

function LoginPage() {
  return (
    <div className="login-page">
      <div className="login-container">
        <h1>Login</h1>
        <p className="page-description">
          Sign in to access your account
        </p>

        <div className="login-form-placeholder">
          <p className="placeholder-text">
            Login form will be implemented here in a future sprint.
          </p>
          <p className="placeholder-note">
            The authentication backend is already implemented (Sprint 1, Part 1).
            This form will connect to the /auth/login endpoint.
          </p>
          
          <div className="login-options">
            <div className="login-option">
              <h3>Students</h3>
              <p>Login with WatIAM SSO</p>
            </div>
            <div className="login-option">
              <h3>Visitors</h3>
              <p>Login with email and password</p>
            </div>
            <div className="login-option">
              <h3>Staff</h3>
              <p>Login with staff credentials</p>
            </div>
          </div>
        </div>

        <div className="signup-link">
          <p>
            Don't have an account?{' '}
            <Link to="/signup">Sign up here</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage

