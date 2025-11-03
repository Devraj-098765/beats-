import { useState, useEffect } from 'react'
import NavBar from '../NavBar.jsx'
import Footer from '../Footer.jsx'
import Notification from '../Notification.jsx'
import { sellerAuth } from './auth.js'
import { API_BASE } from '../config.js'
import './Profile.css'

function SellerProfile() {
  const [seller, setSeller] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notification, setNotification] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [authChecking, setAuthChecking] = useState(true)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imagePreview, setImagePreview] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    bio: '',
    location: '',
    website: '',
    profileImage: '',
    role: 'Producer',
    genres: [],
    socialLinks: {
      instagram: '',
      twitter: '',
      youtube: '',
      soundcloud: ''
    }
  })

  const roles = ['Producer', 'Vocalist', 'Engineer', 'Composer', 'Songwriter', 'Mixer', 'Mastering']
  const availableGenres = ['Hip Hop', 'Trap', 'R&B', 'Pop', 'Drill', 'Afrobeats', 'Hyperpop', 'Electronic', 'Rock', 'Jazz', 'Soul', 'Country', 'Folk']

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // First check localStorage
        const currentSeller = sellerAuth.getSeller()
        if (!currentSeller) {
          sellerAuth.clearSeller()
          setAuthChecking(false)
          window.location.hash = '/sellers/login'
          return
        }
        
        // Verify seller is still authenticated on backend
        const res = await fetch(`${API_BASE}/api/sellers/profile`, {
          credentials: 'include',
          mode: 'cors'
        })
        
        if (!res.ok || res.status === 401 || res.status === 403) {
          sellerAuth.clearSeller()
          setAuthChecking(false)
          window.location.hash = '/sellers/login'
          return
        }
        
        const data = await res.json()
        if (!data.seller) {
          sellerAuth.clearSeller()
          setAuthChecking(false)
          window.location.hash = '/sellers/login'
          return
        }
        
        // Ensure isSeller flag is set (backend should always return this for authenticated sellers)
        if (!data.seller.isSeller) {
          sellerAuth.clearSeller()
          setAuthChecking(false)
          window.location.hash = '/sellers/login'
          return
        }
        
        console.log('Auth check - Seller data received:', data.seller)
        setSeller(data.seller)
        sellerAuth.setSeller(data.seller) // Update local storage with latest data
        // Also update formData immediately from the auth check data
        setFormData({
          name: data.seller.name || '',
          email: data.seller.email || '',
          bio: data.seller.bio || '',
          location: data.seller.location || '',
          website: data.seller.website || '',
          profileImage: data.seller.profileImage || '',
          role: data.seller.role || 'Producer',
          genres: data.seller.genres || [],
          socialLinks: {
            instagram: data.seller.socialLinks?.instagram || '',
            twitter: data.seller.socialLinks?.twitter || '',
            youtube: data.seller.socialLinks?.youtube || '',
            soundcloud: data.seller.socialLinks?.soundcloud || ''
          }
        })
        setAuthChecking(false)
        // Don't call fetchProfile again since we already have the data from auth check
        // fetchProfile()
      } catch (error) {
        console.error('Auth check failed:', error)
        sellerAuth.clearSeller()
        setAuthChecking(false)
        window.location.hash = '/sellers/login'
        return
      }
    }
    
    checkAuth()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      console.log('Fetching profile from:', `${API_BASE}/api/sellers/profile`)
      
      const res = await fetch(`${API_BASE}/api/sellers/profile`, {
        credentials: 'include',
        mode: 'cors'
      })

      console.log('Profile fetch response status:', res.status, res.statusText)
      console.log('Profile fetch response ok:', res.ok)

      if (res.ok) {
        const data = await res.json()
        console.log('Profile data fetched:', data)
        console.log('Seller object:', data.seller)
        
        if (data.seller) {
          console.log('Bio:', data.seller.bio, 'Type:', typeof data.seller.bio) // Debug
          console.log('Location:', data.seller.location, 'Type:', typeof data.seller.location) // Debug
          console.log('Website:', data.seller.website, 'Type:', typeof data.seller.website) // Debug
          console.log('Genres:', data.seller.genres, 'Length:', data.seller.genres?.length) // Debug
          
          setSeller(data.seller)
          setFormData({
            name: data.seller.name || '',
            email: data.seller.email || '',
            bio: data.seller.bio || '',
            location: data.seller.location || '',
            website: data.seller.website || '',
            profileImage: data.seller.profileImage || '',
            role: data.seller.role || 'Producer',
            genres: data.seller.genres || [],
            socialLinks: {
              instagram: data.seller.socialLinks?.instagram || '',
              twitter: data.seller.socialLinks?.twitter || '',
              youtube: data.seller.socialLinks?.youtube || '',
              soundcloud: data.seller.socialLinks?.soundcloud || ''
            }
          })
        } else {
          console.error('No seller data in response:', data)
          showNotification('Profile data not found in response', 'error')
        }
      } else if (res.status === 401) {
        console.error('Unauthorized - redirecting to login')
        sellerAuth.clearSeller()
        window.location.hash = '/sellers/login'
      } else {
        const errorText = await res.text()
        console.error('Failed to fetch profile - Status:', res.status, 'Response:', errorText)
        let errorData
        try {
          errorData = JSON.parse(errorText)
        } catch {
          errorData = { error: errorText || 'Unknown error' }
        }
        console.error('Parsed error data:', errorData)
        showNotification(errorData.error || `Failed to load profile (${res.status})`, 'error')
      }
    } catch (error) {
      console.error('Network error fetching profile:', error)
      console.error('Error details:', error.message, error.stack)
      showNotification(`Network error: ${error.message}`, 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    if (name.startsWith('socialLinks.')) {
      const socialKey = name.split('.')[1]
      setFormData(prev => ({
        ...prev,
        socialLinks: {
          ...prev.socialLinks,
          [socialKey]: value
        }
      }))
    } else if (name === 'genres') {
      // Handle genre checkboxes
      setFormData(prev => {
        const genres = checked
          ? [...prev.genres, value]
          : prev.genres.filter(g => g !== value)
        return { ...prev, genres }
      })
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      showNotification('Please select an image file', 'error')
      return
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showNotification('Image size must be less than 5MB', 'error')
      return
    }

    // Show preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setImagePreview(e.target.result)
    }
    reader.readAsDataURL(file)

    // Upload image
    try {
      setUploadingImage(true)
      const formData = new FormData()
      formData.append('image', file)

      const res = await fetch(`${API_BASE}/api/sellers/profile/upload-image`, {
        method: 'POST',
        credentials: 'include',
        mode: 'cors',
        body: formData
      })

      if (res.ok) {
        const data = await res.json()
        setFormData(prev => ({ ...prev, profileImage: data.imageUrl }))
        showNotification('Image uploaded successfully!')
        
        // Update seller state with new image URL
        if (seller) {
          setSeller({ ...seller, profileImage: data.imageUrl })
        }
      } else {
        const errorData = await res.json()
        showNotification(errorData.error || 'Failed to upload image', 'error')
        setImagePreview(null)
      }
    } catch (error) {
      console.error('Error uploading image:', error)
      showNotification('Network error. Please try again.', 'error')
      setImagePreview(null)
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      const res = await fetch(`${API_BASE}/api/sellers/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        const data = await res.json()
        setSeller(data.seller)
        sellerAuth.setSeller(data.seller)
        setIsEditing(false)
        showNotification('Profile updated successfully!')
      } else {
        const errorData = await res.json()
        showNotification(errorData.error || 'Failed to update profile', 'error')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      showNotification('Network error. Please try again.', 'error')
    } finally {
      setSaving(false)
    }
  }

  // Show loading state while checking authentication
  if (authChecking || !seller) {
    return (
      <>
        <NavBar />
        <main style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0c0c0d' }}>
          <div className="loading">Verifying authentication...</div>
        </main>
        <Footer />
      </>
    )
  }

  if (loading) {
    return (
      <>
        <NavBar />
        <main style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0c0c0d' }}>
          <div className="loading">Loading profile...</div>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
      <NavBar />
      <main className="seller-profile-main">
        <div className="seller-profile-container">
          {/* Profile Hero Section */}
          <div className="profile-hero">
            <div className="profile-hero-background"></div>
            <div className="profile-hero-content">
              <div className="profile-avatar-wrapper">
                {seller.profileImage ? (
                  <img 
                    src={seller.profileImage.startsWith('http') ? seller.profileImage : `${API_BASE}${seller.profileImage}`}
                    alt={seller.name} 
                    className="profile-avatar-large" 
                  />
                ) : (
                  <div className="profile-avatar-placeholder">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </div>
                )}
              </div>
              <div className="profile-hero-info">
                <h1 className="profile-name">{seller.name || 'Musician'}</h1>
                <div className="profile-role-badge">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                    <path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                  {seller.role || 'Producer'}
                </div>
                {seller.location && (
                  <div className="profile-location">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                    {seller.location}
                  </div>
                )}
              </div>
              <button 
                className={`profile-edit-btn ${isEditing ? 'editing' : ''}`}
                onClick={(e) => {
                  e.preventDefault()
                  if (isEditing) {
                    fetchProfile()
                  }
                  setIsEditing(!isEditing)
                }}
              >
                {isEditing ? (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                    Cancel
                  </>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    Edit Profile
                  </>
                )}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="profile-form">
            {/* Main Profile Card */}
            <div className="profile-card-main">
              {/* Profile Image Upload - Only shown in edit mode */}
              {isEditing && (
                <div className="profile-section">
                  <h2 className="section-title">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                      <circle cx="8.5" cy="8.5" r="1.5"/>
                      <polyline points="21 15 16 10 5 21"/>
                    </svg>
                    Profile Image
                  </h2>
                  <div className="form-group">
                    <label htmlFor="profileImageFile" className="file-upload-label">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="17 8 12 3 7 8"/>
                        <line x1="12" y1="3" x2="12" y2="15"/>
                      </svg>
                      Choose Profile Image
                    </label>
                    <input
                      type="file"
                      id="profileImageFile"
                      name="profileImageFile"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                    {(imagePreview || seller.profileImage) && (
                      <div className="image-preview-container">
                        <img 
                          src={imagePreview || (seller.profileImage?.startsWith('http') ? seller.profileImage : `${API_BASE}${seller.profileImage}`)} 
                          alt="Preview" 
                          className="image-preview"
                        />
                        {uploadingImage && (
                          <div className="upload-overlay">
                            <div className="upload-spinner"></div>
                            <span>Uploading...</span>
                          </div>
                        )}
                      </div>
                    )}
                    {uploadingImage && (
                      <p className="upload-status">Uploading image...</p>
                    )}
                  </div>
                </div>
              )}

              {/* Basic Information */}
              {!isEditing && (
                <div className="profile-section">
                  <h2 className="section-title">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                    About
                  </h2>
                  <div className="profile-info-grid">
                    {/* Helper function to check if value exists and is not empty */}
                    {seller.bio && seller.bio.trim() && (
                      <div className="info-item">
                        <div className="info-label">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                          </svg>
                          Bio
                        </div>
                        <div className="info-value bio-text">{seller.bio}</div>
                      </div>
                    )}

                    {seller.location && seller.location.trim() && (
                      <div className="info-item">
                        <div className="info-label">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                            <circle cx="12" cy="10" r="3"/>
                          </svg>
                          Location
                        </div>
                        <div className="info-value">{seller.location}</div>
                      </div>
                    )}

                    {seller.website && seller.website.trim() && (
                      <div className="info-item">
                        <div className="info-label">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10"/>
                            <line x1="2" y1="12" x2="22" y2="12"/>
                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                          </svg>
                          Website
                        </div>
                        <div className="info-value">
                          <a href={seller.website.startsWith('http') ? seller.website : `https://${seller.website}`} target="_blank" rel="noopener noreferrer" className="info-link">
                            {seller.website}
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                              <polyline points="15 3 21 3 21 9"/>
                              <line x1="10" y1="14" x2="21" y2="3"/>
                            </svg>
                          </a>
                        </div>
                      </div>
                    )}

                    {seller.genres && seller.genres.length > 0 && (
                      <div className="info-item">
                        <div className="info-label">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 18V5l12-2v13"/>
                            <circle cx="6" cy="18" r="3"/>
                            <circle cx="18" cy="16" r="3"/>
                          </svg>
                          Genres
                        </div>
                        <div className="info-value">
                          <div className="genres-display">
                            {seller.genres.map((genre, idx) => (
                              <span key={idx} className="genre-badge">{genre}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Show message if no about info is available */}
                    {(!seller.bio || !seller.bio.trim()) && 
                     (!seller.location || !seller.location.trim()) && 
                     (!seller.website || !seller.website.trim()) && 
                     (!seller.genres || seller.genres.length === 0) && (
                      <div className="info-empty">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="12" y1="8" x2="12" y2="12"/>
                          <line x1="12" y1="16" x2="12.01" y2="16"/>
                        </svg>
                        <p>No profile information available. Click "Edit Profile" to add your bio, location, website, and genres.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Edit Mode - Show all fields */}
              {isEditing && (
                <>
                  <div className="profile-section">
                    <h2 className="section-title">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                      </svg>
                      Basic Information
                    </h2>
                    <div className="form-grid">
                      <div className="form-group">
                        <label htmlFor="name">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                            <circle cx="12" cy="7" r="4"/>
                          </svg>
                          Name
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="role">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                            <path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
                          </svg>
                          Role
                        </label>
                        <select
                          id="role"
                          name="role"
                          value={formData.role}
                          onChange={handleChange}
                        >
                          {roles.map(role => (
                            <option key={role} value={role}>{role}</option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label htmlFor="email">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                            <polyline points="22,6 12,13 2,6"/>
                          </svg>
                          Email
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="location">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                            <circle cx="12" cy="10" r="3"/>
                          </svg>
                          Location
                        </label>
                        <input
                          type="text"
                          id="location"
                          name="location"
                          value={formData.location}
                          onChange={handleChange}
                          placeholder="City, Country"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="bio">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                        </svg>
                        Bio
                      </label>
                      <textarea
                        id="bio"
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        rows="5"
                        placeholder="Tell us about yourself, your music style, and what makes you unique..."
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="website">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="2" y1="12" x2="22" y2="12"/>
                          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                        </svg>
                        Website
                      </label>
                      <input
                        type="url"
                        id="website"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        placeholder="https://yourwebsite.com"
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M9 18V5l12-2v13"/>
                          <circle cx="6" cy="18" r="3"/>
                          <circle cx="18" cy="16" r="3"/>
                        </svg>
                        Genres
                      </label>
                      <div className="genres-checkboxes">
                        {availableGenres.map(genre => (
                          <label key={genre} className="genre-checkbox">
                            <input
                              type="checkbox"
                              name="genres"
                              value={genre}
                              checked={formData.genres.includes(genre)}
                              onChange={handleChange}
                            />
                            <span>{genre}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Social Links - Only show if there are any or in edit mode */}
              {(isEditing || (seller.socialLinks && (
                seller.socialLinks.instagram || 
                seller.socialLinks.twitter || 
                seller.socialLinks.youtube || 
                seller.socialLinks.soundcloud
              ))) && (
                <div className="profile-section">
                  <h2 className="section-title">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                      <circle cx="9" cy="7" r="4"/>
                      <path d="M23 21v-2a4 4 0 0 0-3-3"/>
                      <line x1="16" y1="3.13" x2="16" y2="3.13" />
                    </svg>
                    Social Links
                  </h2>
                  {isEditing ? (
                    <div className="social-links-grid">
                      <div className="social-link-item">
                        <label htmlFor="instagram" className="social-label">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" fill="white"/>
                            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke="white" strokeWidth="2"/>
                          </svg>
                          Instagram
                        </label>
                        <input
                          type="text"
                          id="instagram"
                          name="socialLinks.instagram"
                          value={formData.socialLinks.instagram}
                          onChange={handleChange}
                          placeholder="@username"
                        />
                      </div>

                      <div className="social-link-item">
                        <label htmlFor="twitter" className="social-label">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/>
                          </svg>
                          Twitter
                        </label>
                        <input
                          type="text"
                          id="twitter"
                          name="socialLinks.twitter"
                          value={formData.socialLinks.twitter}
                          onChange={handleChange}
                          placeholder="@username"
                        />
                      </div>

                      <div className="social-link-item">
                        <label htmlFor="youtube" className="social-label">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/>
                            <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="white"/>
                          </svg>
                          YouTube
                        </label>
                        <input
                          type="text"
                          id="youtube"
                          name="socialLinks.youtube"
                          value={formData.socialLinks.youtube}
                          onChange={handleChange}
                          placeholder="Channel URL or ID"
                        />
                      </div>

                      <div className="social-link-item">
                        <label htmlFor="soundcloud" className="social-label">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M1.175 13.125L2 12.275v1.7c0 .075 0 .15.025.2L1.175 13.125zm19.025-4.15c-.175 0-.325.05-.475.1-.075-.05-.125-.1-.2-.1H19.9c-.225 0-.425.075-.575.175l-.025-.025c-.075-.05-.175-.075-.275-.075-.075 0-.15.025-.225.05-.35-.325-.775-.525-1.275-.525-.075 0-.15.025-.225.025-.325-.375-.775-.625-1.275-.625-.1 0-.2.025-.3.05-.4-.35-.875-.575-1.425-.575-.275 0-.525.05-.775.125-.425-.425-1-.675-1.625-.675-.375 0-.725.075-1.05.2-.325-.35-.775-.575-1.275-.575-.425 0-.825.125-1.15.35-.1-.025-.2-.05-.3-.05-.5 0-.95.2-1.3.525-.075-.025-.15-.05-.225-.05-.5 0-.925.2-1.275.525-.075-.025-.15-.05-.225-.05-.1 0-.2.025-.275.075l-.025.025c-.15-.1-.35-.175-.575-.175H4.5c-.075 0-.125.05-.2.1-.15-.05-.3-.1-.475-.1-.55 0-1 .45-1 1v6c0 .55.45 1 1 1 .175 0 .325-.05.475-.1.075.05.125.1.2.1h.05c.225 0 .425-.075.575-.175l.025.025c.075.05.175.075.275.075.075 0 .15-.025.225-.05.35.325.775.525 1.275.525.075 0 .15-.025.225-.025.325.375.775.625 1.275.625.1 0 .2-.025.3-.05.4.35.875.575 1.425.575.275 0 .525-.05.775-.125.425.425 1 .675 1.625.675.375 0 .725-.075 1.05-.2.325.35.775.575 1.275.575.425 0 .825-.125 1.15-.35.1.025.2.05.3.05.5 0 .95-.2 1.3-.525.075.025.15.05.225.05.5 0 .925-.2 1.275-.525.075.025.15.05.225.05.1 0 .2-.025.275-.075l.025-.025c.15.1.35.175.575.175h.05c.075 0 .125-.05.2-.1.15.05.3.1.475.1.55 0 1-.45 1-1v-6c0-.55-.45-1-1-1z"/>
                          </svg>
                          SoundCloud
                        </label>
                        <input
                          type="text"
                          id="soundcloud"
                          name="socialLinks.soundcloud"
                          value={formData.socialLinks.soundcloud}
                          onChange={handleChange}
                          placeholder="Profile URL"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="social-links-display">
                      {seller.socialLinks?.instagram && (
                        <a 
                          href={`https://instagram.com/${seller.socialLinks.instagram.replace('@', '')}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="social-link-display instagram"
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" fill="white"/>
                            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke="white" strokeWidth="2"/>
                          </svg>
                          <span>{seller.socialLinks.instagram}</span>
                        </a>
                      )}
                      {seller.socialLinks?.twitter && (
                        <a 
                          href={`https://twitter.com/${seller.socialLinks.twitter.replace('@', '')}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="social-link-display twitter"
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/>
                          </svg>
                          <span>{seller.socialLinks.twitter}</span>
                        </a>
                      )}
                      {seller.socialLinks?.youtube && (
                        <a 
                          href={seller.socialLinks.youtube} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="social-link-display youtube"
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/>
                            <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="white"/>
                          </svg>
                          <span>YouTube</span>
                        </a>
                      )}
                      {seller.socialLinks?.soundcloud && (
                        <a 
                          href={seller.socialLinks.soundcloud} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="social-link-display soundcloud"
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M1.175 13.125L2 12.275v1.7c0 .075 0 .15.025.2L1.175 13.125zm19.025-4.15c-.175 0-.325.05-.475.1-.075-.05-.125-.1-.2-.1H19.9c-.225 0-.425.075-.575.175l-.025-.025c-.075-.05-.175-.075-.275-.075-.075 0-.15.025-.225.05-.35-.325-.775-.525-1.275-.525-.075 0-.15.025-.225.025-.325-.375-.775-.625-1.275-.625-.1 0-.2.025-.3.05-.4-.35-.875-.575-1.425-.575-.275 0-.525.05-.775.125-.425-.425-1-.675-1.625-.675-.375 0-.725.075-1.05.2-.325-.35-.775-.575-1.275-.575-.425 0-.825.125-1.15.35-.1-.025-.2-.05-.3-.05-.5 0-.95.2-1.3.525-.075-.025-.15-.05-.225-.05-.5 0-.925.2-1.275.525-.075-.025-.15-.05-.225-.05-.1 0-.2.025-.275.075l-.025.025c-.15-.1-.35-.175-.575-.175H4.5c-.075 0-.125.05-.2.1-.15-.05-.3-.1-.475-.1-.55 0-1 .45-1 1v6c0 .55.45 1 1 1 .175 0 .325-.05.475-.1.075.05.125.1.2.1h.05c.225 0 .425-.075.575-.175l.025.025c.075.05.175.075.275.075.075 0 .15-.025.225-.05.35.325.775.525 1.275.525.075 0 .15-.025.225-.025.325.375.775.625 1.275.625.1 0 .2-.025.3-.05.4.35.875.575 1.425.575.275 0 .525-.05.775-.125.425.425 1 .675 1.625.675.375 0 .725-.075 1.05-.2.325.35.775.575 1.275.575.425 0 .825-.125 1.15-.35.1.025.2.05.3.05.5 0 .95-.2 1.3-.525.075.025.15.05.225.05.5 0 .925-.2 1.275-.525.075.025.15.05.225.05.1 0 .2-.025.275-.075l.025-.025c.15.1.35.175.575.175h.05c.075 0 .125-.05.2-.1.15.05.3.1.475.1.55 0 1-.45 1-1v-6c0-.55-.45-1-1-1z"/>
                          </svg>
                          <span>SoundCloud</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              {isEditing && (
                <div className="profile-actions">
                  <button type="submit" className="btn-save" disabled={saving}>
                    {saving ? (
                      <>
                        <svg className="spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                        </svg>
                        Saving...
                      </>
                    ) : (
                      <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                          <polyline points="17 21 17 13 7 13 7 21"/>
                          <polyline points="7 3 7 8 15 8"/>
                        </svg>
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default SellerProfile

