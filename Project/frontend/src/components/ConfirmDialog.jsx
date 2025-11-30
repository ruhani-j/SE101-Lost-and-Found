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
  if (!isOpen) return null

  const handleConfirm = (e) => {
    e.preventDefault()
    e.stopPropagation()
    console.log('[ConfirmDialog] Confirm clicked')
    onConfirm()
  }

  const handleCancel = (e) => {
    e.preventDefault()
    e.stopPropagation()
    console.log('[ConfirmDialog] Cancel clicked')
    onClose()
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      console.log('[ConfirmDialog] Overlay clicked')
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

  console.log('[ConfirmDialog] Rendering - isOpen:', isOpen, 'type:', type)

  return (
    <div 
      className="confirm-dialog-overlay" 
      onClick={handleOverlayClick}
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 999999
      }}
    >
      <div 
        className="confirm-dialog" 
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          zIndex: 1000000
        }}
      >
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
}

export default ConfirmDialog

