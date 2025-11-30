/**
 * Confirm Dialog Component
 * Sprint 4: UI Improvements - Custom Confirmation Modals
 * 
 * Beautiful custom confirmation dialog to replace browser alerts
 * 
 * Author: Team 15
 * Sprint: 4
 */

import React from 'react'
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
  console.log('[ConfirmDialog] Rendering with isOpen:', isOpen, 'title:', title)
  if (!isOpen) return null

  const handleConfirm = () => {
    onConfirm()
    onClose()
  }

  const getIcon = () => {
    switch(type) {
      case 'danger':
        return '⚠️'
      case 'info':
        return 'ℹ️'
      case 'warning':
      default:
        return '⚠️'
    }
  }

  return (
    <div className="confirm-dialog-overlay" onClick={onClose}>
      <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className={`confirm-dialog-header ${type}`}>
          <span className="confirm-dialog-icon">{getIcon()}</span>
          <h2 className="confirm-dialog-title">{title}</h2>
        </div>
        
        <div className="confirm-dialog-body">
          <p className="confirm-dialog-message">{message}</p>
        </div>
        
        <div className="confirm-dialog-footer">
          <button 
            className="confirm-dialog-button cancel"
            onClick={onClose}
          >
            {cancelText}
          </button>
          <button 
            className={`confirm-dialog-button confirm ${type}`}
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

