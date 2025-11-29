/**
 * Claim Modal Component
 * Sprint 3: Item Claiming UI (Front-End)
 * 
 * Modal for students to submit claims for lost items.
 * Pre-fills user information from session and allows verification text entry.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 3
 */

import React, { useState, useEffect } from 'react'
import ReactDOM from 'react-dom'
import { claimsAPI, authAPI } from '../services/api'
import toast from 'react-hot-toast'
import './ClaimModal.css'

function ClaimModal({ item, isOpen, onClose, onClaimSuccess }) {
  const [formData, setFormData] = useState({
    verificationText: '',
    phone: ''
  })
  const [userInfo, setUserInfo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // Fetch user info when modal opens and lock body scroll
  useEffect(() => {
    if (isOpen) {
      // Lock body scroll
      document.body.style.overflow = 'hidden'
      
      fetchUserInfo()
      setFormData({ verificationText: '', phone: '' })
      setError('')
      setSuccess(false)
    } else {
      // Unlock body scroll
      document.body.style.overflow = 'unset'
    }
    
    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const fetchUserInfo = async () => {
    try {
      const data = await authAPI.getCurrentUser()
      setUserInfo(data.user)
    } catch (error) {
      console.error('Error fetching user info:', error)
      setError('Failed to load user information')
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate verification text
    if (!formData.verificationText.trim()) {
      const msg = 'Please provide verification details'
      setError(msg)
      toast.error(msg)
      return
    }

    if (formData.verificationText.trim().length < 10) {
      const msg = 'Verification details must be at least 10 characters'
      setError(msg)
      toast.error(msg)
      return
    }

    setLoading(true)
    setError('')

    try {
      const claimData = {
        item_id: item.item_id,
        verification_text: formData.verificationText.trim(),
        phone: formData.phone.trim() || undefined
      }

      await claimsAPI.createClaim(claimData)
      setSuccess(true)
      
      // Success toast
      toast.success('Claim submitted successfully! 🎉', {
        duration: 3000,
      })
      
      // Wait a moment for user to see success message, then close
      setTimeout(() => {
        onClaimSuccess && onClaimSuccess()
        onClose()
      }, 1500)
      
    } catch (error) {
      console.error('Error submitting claim:', error)
      let errorMsg = ''
      
      if (error.response?.data?.error) {
        errorMsg = error.response.data.error
      } else {
        errorMsg = 'Failed to submit claim. Please try again.'
      }
      
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  // Don't render anything if modal is not open
  if (!isOpen) {
    return null
  }

  // Render modal using React Portal to ensure it's always at the root level
  const modalContent = (
    <div className="modal-overlay" onClick={onClose} aria-modal="true" role="dialog">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Claim This Item</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {success ? (
          <div className="modal-body">
            <div className="success-message">
              <div className="success-icon">✓</div>
              <h3>Claim Submitted Successfully!</h3>
              <p>Your claim has been submitted for review. Check "My Claims" to track its status.</p>
            </div>
          </div>
        ) : (
          <>
            <div className="modal-body">
              {/* Item Info */}
              <div className="claim-item-info">
                <h3>Item Details</h3>
                <div className="info-grid">
                  <div className="info-row">
                    <span className="info-label">Category:</span>
                    <span className="info-value">{item.category}</span>
                  </div>
                  {item.description && (
                    <div className="info-row">
                      <span className="info-label">Description:</span>
                      <span className="info-value">{item.description}</span>
                    </div>
                  )}
                  <div className="info-row">
                    <span className="info-label">Found at:</span>
                    <span className="info-value">{item.location_found}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Pickup at:</span>
                    <span className="info-value">{item.pickup_at}</span>
                  </div>
                </div>
              </div>

              {/* User Info (pre-filled) */}
              {userInfo && (
                <div className="claim-user-info">
                  <h3>Your Information</h3>
                  <div className="info-grid">
                    <div className="info-row">
                      <span className="info-label">Name:</span>
                      <span className="info-value">{userInfo.name}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Email:</span>
                      <span className="info-value">{userInfo.email}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Claim Form */}
              <form onSubmit={handleSubmit} className="claim-form">
                <div className="form-group">
                  <label htmlFor="verificationText">
                    Verification Details <span className="required">*</span>
                  </label>
                  <textarea
                    id="verificationText"
                    name="verificationText"
                    value={formData.verificationText}
                    onChange={handleChange}
                    placeholder="Describe the item in detail to prove it's yours. Include specific details like brand, color, contents, unique features, etc."
                    rows="4"
                    required
                  />
                  <small className="form-hint">
                    Provide specific details about the item to help staff verify your claim (min. 10 characters)
                  </small>
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number (optional)</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="519-555-0123"
                  />
                  <small className="form-hint">
                    Staff may contact you at this number if needed
                  </small>
                </div>

                {error && (
                  <div className="error-message">
                    {error}
                  </div>
                )}

                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={onClose}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Submitting...' : 'Submit Claim'}
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  )

  // Use React Portal to render modal at root level
  return ReactDOM.createPortal(
    modalContent,
    document.body
  )
}

export default ClaimModal

