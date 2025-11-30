/**
 * Confirm Dialog Component
 * Sprint 4: UI Improvements - Custom Confirmation Modals
 * 
 * Beautiful custom confirmation dialog to replace browser alerts
 * 
 * Author: Team 15
 * Sprint: 4
 */

import React, { useEffect } from 'react'
import ReactDOM from 'react-dom'
import './ConfirmDialog.css'

/**
 * ConfirmDialog renders via React Portal to avoid z-index / stacking issues.
 * This guarantees the modal sits on top of every other component.
 */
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

  // Log when dialog opens for debugging
  useEffect(() => {
    if (isOpen) {
      console.log('[ConfirmDialog] Dialog opened', { title, type })
    }
  }, [isOpen, title, type])

  if (!isOpen) return null

  const handleConfirm = (e) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    onConfirm()
  }

  const handleCancel = (e) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    onClose()
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  const getIcon = () => {
    switch(type) {
      case 'danger':
        return '🗑️'
      case 'info':
        return 'ℹ️'
      case 'warning':
      default:
        return '⚠️'
    }
  }

  // Use simple CSS classes instead of complex inline styles for reliability
  const dialog = (
    <div 
      className="confirm-dialog-overlay" 
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
    >
      <div 
        className="confirm-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`confirm-dialog-header ${type}`}>
          <span className="confirm-dialog-icon">{getIcon()}</span>
          <h2 className="confirm-dialog-title" id="confirm-dialog-title">{title}</h2>
        </div>
        
        <div className="confirm-dialog-body">
          <p className="confirm-dialog-message" id="confirm-dialog-message">{message}</p>
        </div>
        
        <div className="confirm-dialog-footer">
          <button 
            className="confirm-dialog-button cancel"
            onClick={handleCancel}
            type="button"
          >
            {cancelText}
          </button>
          <button 
            className={`confirm-dialog-button confirm ${type}`}
            onClick={handleConfirm}
            type="button"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )

  return ReactDOM.createPortal(
    dialog,
    document.getElementById('confirm-dialog-root') || document.body
  )
}

export default ConfirmDialog
