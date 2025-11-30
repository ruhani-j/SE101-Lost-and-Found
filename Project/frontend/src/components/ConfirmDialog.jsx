/**
 * Confirm Dialog Component - COMPLETE REWRITE
 * Simple, bulletproof delete confirmation modal
 */

import React, { useEffect } from 'react'
import './ConfirmDialog.css'

function ConfirmDialog({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = 'Confirm Delete',
  message = 'Are you sure you want to delete this item?',
  confirmText = 'Delete',
  cancelText = 'Cancel',
  type = 'danger'
}) {
  console.log('[ConfirmDialog] Render - isOpen:', isOpen)

  // Lock body scroll when dialog is open
  useEffect(() => {
    if (isOpen) {
      console.log('[ConfirmDialog] Locking body scroll')
      document.body.style.overflow = 'hidden'
    } else {
      console.log('[ConfirmDialog] Unlocking body scroll')
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) {
    console.log('[ConfirmDialog] Not open, returning null')
    return null
  }

  const handleConfirm = (e) => {
    console.log('[ConfirmDialog] Confirm button clicked')
    e.preventDefault()
    e.stopPropagation()
    if (onConfirm) {
      console.log('[ConfirmDialog] Calling onConfirm callback')
      onConfirm()
    } else {
      console.error('[ConfirmDialog] No onConfirm callback provided!')
    }
  }

  const handleCancel = (e) => {
    console.log('[ConfirmDialog] Cancel button clicked')
    e.preventDefault()
    e.stopPropagation()
    if (onClose) {
      console.log('[ConfirmDialog] Calling onClose callback')
      onClose()
    } else {
      console.error('[ConfirmDialog] No onClose callback provided!')
    }
  }

  const handleOverlayClick = (e) => {
    console.log('[ConfirmDialog] Overlay clicked')
    if (e.target === e.currentTarget) {
      console.log('[ConfirmDialog] Overlay background clicked, closing')
      e.preventDefault()
      e.stopPropagation()
      if (onClose) {
        onClose()
      }
    }
  }

  const handleDialogClick = (e) => {
    console.log('[ConfirmDialog] Dialog box clicked')
    e.stopPropagation()
  }

  console.log('[ConfirmDialog] Rendering dialog')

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
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 999999,
        padding: '20px'
      }}
    >
      <div 
        className="confirm-dialog-box"
        onClick={handleDialogClick}
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          padding: '0',
          maxWidth: '500px',
          width: '100%',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          zIndex: 1000000,
          position: 'relative'
        }}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #e5e7eb',
          backgroundColor: type === 'danger' ? '#fef2f2' : '#f9fafb',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <span style={{ fontSize: '24px' }}>🗑️</span>
          <h3 style={{ 
            margin: 0, 
            fontSize: '18px', 
            fontWeight: 600, 
            color: '#111827' 
          }}>
            {title}
          </h3>
        </div>
        
        {/* Content */}
        <div style={{
          padding: '24px',
          color: '#374151',
          fontSize: '16px',
          lineHeight: '1.5'
        }}>
          <p style={{ margin: 0 }}>{message}</p>
        </div>
        
        {/* Actions */}
        <div style={{
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '12px',
          borderTop: '1px solid #e5e7eb',
          backgroundColor: '#f9fafb'
        }}>
          <button 
            type="button"
            onClick={handleCancel}
            style={{
              padding: '10px 20px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              backgroundColor: '#ffffff',
              color: '#374151',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#f3f4f6'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#ffffff'}
          >
            {cancelText}
          </button>
          <button 
            type="button"
            onClick={handleConfirm}
            style={{
              padding: '10px 20px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: '#dc2626',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#b91c1c'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#dc2626'}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
