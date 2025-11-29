/**
 * UW Lost-and-Found App - Main Entry Point
 * Sprint 1: Full-Stack Project Structure & Front-End Navigation
 * 
 * This is the main entry point for the React application.
 * Sets up React Router and renders the App component.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 1
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)


