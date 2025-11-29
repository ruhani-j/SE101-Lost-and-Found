/**
 * Staff Dashboard Page Component
 * Sprint 3: Staff Claiming Management UI (Front-End)
 * 
 * Provides a dashboard for staff to add lost-and-found items.
 * Includes link to claims management system.
 * Only accessible to authenticated staff members.
 * 
 * Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
 * Sprint: 3
 */

import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authAPI, itemsAPI } from '../services/api'
import ItemCard from '../components/ItemCard'
import './StaffDashboardPage.css'

function StaffDashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isStaff, setIsStaff] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)
  const [user, setUser] = useState(null)
  const [items, setItems] = useState([])
  const [itemsLoading, setItemsLoading] = useState(false)
  const navigate = useNavigate()

  // Form state
  const [formData, setFormData] = useState({
    description: '',
    category: '',
    location_found: '',
    pickup_at: 'SLC',
    date_found: '',
    image_url: '',
    found_by_desk: '',
    status: 'unclaimed'
  })

  // Validation errors
  const [validationErrors, setValidationErrors] = useState({})
  
  // Image upload states
  const [imageOption, setImageOption] = useState('url') // 'url' or 'upload'
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  // Check authentication and staff role on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await authAPI.verifySession()
        if (response.valid) {
          setIsAuthenticated(true)
          // Get user info to check role
          const userResponse = await authAPI.getCurrentUser()
          setUser(userResponse)
          if (userResponse.role === 'staff') {
            setIsStaff(true)
            fetchItems() // Load items for staff dashboard
          } else {
            // Not staff - redirect to student dashboard
            navigate('/student/dashboard')
          }
        } else {
          navigate('/login')
        }
      } catch (err) {
        console.error('Authentication check failed:', err)
        navigate('/login')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [navigate])

  // Fetch items for display
  const fetchItems = async () => {
    try {
      setItemsLoading(true)
      const data = await itemsAPI.getAllItems()
      setItems(data.items || [])
    } catch (err) {
      console.error('Error fetching items:', err)
    } finally {
      setItemsLoading(false)
    }
  }

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  // Handle image file selection
  const handleImageFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file')
        return
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image file size must be less than 5MB')
        return
      }
      
      setImageFile(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle image option change
  const handleImageOptionChange = (option) => {
    setImageOption(option)
    setImageFile(null)
    setImagePreview(null)
    setFormData(prev => ({
      ...prev,
      image_url: ''
    }))
  }

  // Validate form
  const validateForm = () => {
    const errors = {}
    
    if (!formData.category.trim()) {
      errors.category = 'Category is required'
    }
    
    if (!formData.location_found.trim()) {
      errors.location_found = 'Location found is required'
    }
    
    if (!formData.pickup_at) {
      errors.pickup_at = 'Pickup location is required'
    }
    
    if (!formData.date_found) {
      errors.date_found = 'Date found is required'
    }
    
    if (!formData.found_by_desk.trim()) {
      errors.found_by_desk = 'Found by desk is required'
    }

    // Validate date format
    if (formData.date_found) {
      try {
        const date = new Date(formData.date_found)
        if (isNaN(date.getTime())) {
          errors.date_found = 'Invalid date format'
        }
      } catch (err) {
        errors.date_found = 'Invalid date format'
      }
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!validateForm()) {
      return
    }

    setSubmitting(true)

    try {
      // Format date_found for backend (ISO format)
      const dateFound = formData.date_found
        ? new Date(formData.date_found).toISOString().replace('T', ' ').substring(0, 19)
        : new Date().toISOString().replace('T', ' ').substring(0, 19)

      // Handle image URL - use uploaded file preview if available
      let imageUrl = formData.image_url || null
      if (imageOption === 'upload' && imagePreview) {
        imageUrl = imagePreview  // Base64 encoded image
      }

      const itemData = {
        description: formData.description || null,
        category: formData.category,
        location_found: formData.location_found,
        pickup_at: formData.pickup_at,
        date_found: dateFound,
        image_url: imageUrl,
        found_by_desk: formData.found_by_desk,
        status: formData.status
      }

      await itemsAPI.createItem(itemData)
      
      setSuccess(true)
      // Reset form
      setFormData({
        description: '',
        category: '',
        location_found: '',
        pickup_at: 'SLC',
        date_found: '',
        image_url: '',
        found_by_desk: '',
        status: 'unclaimed'
      })
      
      // Refresh items list
      fetchItems()
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(false), 5000)
    } catch (err) {
      console.error('Error creating item:', err)
      if (err.response?.status === 403) {
        setError('You do not have permission to create items. Staff access required.')
      } else if (err.response?.status === 400) {
        setError(err.response.data?.error || 'Invalid form data. Please check all fields.')
      } else {
        setError('Failed to create item. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  // Don't render until auth check is complete
  if (loading) {
    return (
      <div className="staff-dashboard-page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !isStaff) {
    return null
  }

  return (
    <div className="staff-dashboard-page">
      <div className="dashboard-header">
        <h1>Staff Dashboard</h1>
        <p className="welcome-message">
          Welcome, {user?.name || 'Staff'}! Manage lost-and-found items below.
        </p>
      </div>

      {/* Quick Links Section */}
      <div className="quick-links-grid">
        {/* Claims Management Link */}
        <div className="quick-link-card claims-card">
          <div className="card-content">
            <div className="card-icon">📋</div>
            <div className="card-text">
              <h3>Manage Student Claims</h3>
              <p>Review and process claims submitted by students</p>
            </div>
            <Link to="/staff/claims" className="card-button">
              View Claims →
            </Link>
          </div>
        </div>

        {/* Archived Items Link */}
        <div className="quick-link-card archived-card">
          <div className="card-content">
            <div className="card-icon">📦</div>
            <div className="card-text">
              <h3>Archived Items</h3>
              <p>View picked-up items and pickup history</p>
            </div>
            <Link to="/staff/archived" className="card-button">
              View Archive →
            </Link>
          </div>
        </div>

        {/* Analytics Dashboard Link */}
        <div className="quick-link-card analytics-card">
          <div className="card-content">
            <div className="card-icon">📊</div>
            <div className="card-text">
              <h3>Analytics Dashboard</h3>
              <p>View statistics, charts, and activity insights</p>
            </div>
            <Link to="/staff/analytics" className="card-button">
              View Analytics →
            </Link>
          </div>
        </div>

        {/* Activity Log Link */}
        <div className="quick-link-card activity-log-card">
          <div className="card-content">
            <div className="card-icon">📝</div>
            <div className="card-text">
              <h3>Activity Log</h3>
              <p>View audit trail and system activity</p>
            </div>
            <Link to="/staff/activity-log" className="card-button">
              View Activity Log →
            </Link>
          </div>
        </div>
      </div>
      
      <div className="dashboard-sections">
        <div className="add-item-section">
          <h2>Add New Item</h2>
          <p className="section-description">
            Add new lost-and-found items to the database.
          </p>

      {success && (
        <div className="success-message">
          <span className="success-icon">✓</span>
          <span>Item created successfully!</span>
        </div>
      )}

      {error && (
        <div className="error-message">
          <span className="error-icon">✗</span>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="item-form">
        <div className="form-section">
          <h2>Item Information</h2>
          
          <div className="form-group">
            <label htmlFor="category">
              Category <span className="required">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={validationErrors.category ? 'error' : ''}
            >
              <option value="">Select category</option>
              <option value="electronics">Electronics</option>
              <option value="clothing">Clothing</option>
              <option value="cards">Cards</option>
              <option value="keys">Keys</option>
              <option value="bags">Bags</option>
              <option value="books">Books</option>
              <option value="other">Other</option>
            </select>
            {validationErrors.category && (
              <span className="field-error">{validationErrors.category}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Describe the item (type, colour, distinguishing marks, etc.)"
            />
          </div>

          <div className="form-group">
            <label>Item Image (optional)</label>
            
            {/* Image option selector */}
            <div className="image-option-selector">
              <button
                type="button"
                className={`option-btn ${imageOption === 'url' ? 'active' : ''}`}
                onClick={() => handleImageOptionChange('url')}
              >
                🔗 Image URL / Google Drive Link
              </button>
              <button
                type="button"
                className={`option-btn ${imageOption === 'upload' ? 'active' : ''}`}
                onClick={() => handleImageOptionChange('upload')}
              >
                📁 Upload Image
              </button>
            </div>

            {/* URL input */}
            {imageOption === 'url' && (
              <div className="image-input-section">
                <input
                  type="url"
                  id="image_url"
                  name="image_url"
                  value={formData.image_url}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg or Google Drive sharing link"
                  className="url-input"
                />
                <small className="form-hint">
                  📋 Paste a direct image URL or Google Drive sharing link
                </small>
              </div>
            )}

            {/* File upload */}
            {imageOption === 'upload' && (
              <div className="image-input-section">
                <input
                  type="file"
                  id="image_file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="file-input"
                />
                <small className="form-hint">
                  📸 Upload an image file (max 5MB, JPG/PNG/GIF)
                </small>
                
                {/* Image preview */}
                {imagePreview && (
                  <div className="image-preview">
                    <img src={imagePreview} alt="Preview" />
                    <button
                      type="button"
                      className="remove-image-btn"
                      onClick={() => {
                        setImageFile(null)
                        setImagePreview(null)
                      }}
                    >
                      ✕ Remove
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="form-section">
          <h2>Location Information</h2>
          
          <div className="form-group">
            <label htmlFor="location_found">
              Location Found <span className="required">*</span>
            </label>
            <input
              type="text"
              id="location_found"
              name="location_found"
              value={formData.location_found}
              onChange={handleChange}
              placeholder="e.g., Library, SLC, PAC, CIF"
              className={validationErrors.location_found ? 'error' : ''}
            />
            {validationErrors.location_found && (
              <span className="field-error">{validationErrors.location_found}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="pickup_at">
              Pickup Location <span className="required">*</span>
            </label>
            <select
              id="pickup_at"
              name="pickup_at"
              value={formData.pickup_at}
              onChange={handleChange}
              className={validationErrors.pickup_at ? 'error' : ''}
            >
              <option value="SLC">SLC</option>
              <option value="PAC">PAC</option>
              <option value="CIF">CIF</option>
            </select>
            {validationErrors.pickup_at && (
              <span className="field-error">{validationErrors.pickup_at}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="found_by_desk">
              Found By Desk <span className="required">*</span>
            </label>
            <input
              type="text"
              id="found_by_desk"
              name="found_by_desk"
              value={formData.found_by_desk}
              onChange={handleChange}
              placeholder="e.g., SLC, PAC, CIF"
              className={validationErrors.found_by_desk ? 'error' : ''}
            />
            {validationErrors.found_by_desk && (
              <span className="field-error">{validationErrors.found_by_desk}</span>
            )}
          </div>
        </div>

        <div className="form-section">
          <h2>Additional Information</h2>
          
          <div className="form-group">
            <label htmlFor="date_found">
              Date Found <span className="required">*</span>
            </label>
            <input
              type="datetime-local"
              id="date_found"
              name="date_found"
              value={formData.date_found}
              onChange={handleChange}
              className={validationErrors.date_found ? 'error' : ''}
            />
            {validationErrors.date_found && (
              <span className="field-error">{validationErrors.date_found}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="unclaimed">Unclaimed</option>
              <option value="claimed">Claimed</option>
            </select>
            <small className="form-hint">
              Default status for new items is "Unclaimed"
            </small>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            disabled={submitting}
            className="submit-button"
          >
            {submitting ? 'Creating...' : 'Create Item'}
          </button>
          <button
            type="button"
            onClick={() => {
              setFormData({
                description: '',
                category: '',
                location_found: '',
                pickup_at: 'SLC',
                date_found: '',
                image_url: '',
                found_by_desk: '',
                status: 'unclaimed'
              })
              setValidationErrors({})
              setError(null)
            }}
            className="reset-button"
          >
            Reset Form
          </button>
        </div>
      </form>
      </div>

      <div className="items-section">
        <h2>All Lost Items ({items.length})</h2>
        {itemsLoading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading items...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <p>No items in the system yet. Add your first item above!</p>
          </div>
        ) : (
          <div className="items-grid">
            {items.map((item) => (
              <ItemCard key={item.item_id} item={item} />
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  )
}

export default StaffDashboardPage

