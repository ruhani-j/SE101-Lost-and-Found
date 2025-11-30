/**
 * Confirm Dialog Component
 * Sprint 4: UI Improvements - Custom Confirmation Modals
 * 
 * Refactored to be simpler and more robust.
 * Removed Portal to avoid mounting issues.
 * Uses standard fixed positioning.
 */

import React, { useEffect } from 'react'
import './ConfirmDialog.css'

function ConfirmDialog({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = 'Confirm Action',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning' // 'warning', 'danger', 'info'
}) {
  // Lock body scroll when dialog is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleConfirm = (e) => {
    e.stopPropagation()
    onConfirm()
  }

  const handleCancel = (e) => {
    e.stopPropagation()
    onClose()
  }

  const handleOverlayClick = (e) => {
    // Close if clicking the overlay background
    if (e.target === e.currentTarget) {
      e.stopPropagation()
      onClose()
    }
  }

  const getIcon = () => {
    switch(type) {
      case 'danger': return '🗑️'
      case 'info': return 'ℹ️'
      case 'warning':
      default: return '⚠️'
    }
  }

  return (
    <div 
      className="confirm-dialog-overlay" 
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      style={{ display: 'flex' }} // Force display
    >
      <div className="confirm-dialog-box">
        <div className={`confirm-dialog-header header-${type}`}>
          <span className="confirm-dialog-icon">{getIcon()}</span>
          <h3 className="confirm-dialog-title">{title}</h3>
        </div>
        
        <div className="confirm-dialog-content">
          <p>{message}</p>
        </div>
        
        <div className="confirm-dialog-actions">
          <button 
            className="confirm-btn-cancel"
            onClick={handleCancel}
          >
            {cancelText}
          </button>
          <button 
            className={`confirm-btn-action btn-${type}`}
            onClick={handleConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
