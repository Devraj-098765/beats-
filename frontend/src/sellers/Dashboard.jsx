import { useState, useEffect, useRef } from 'react'
import NavBar from '../NavBar.jsx'
import Footer from '../Footer.jsx'
import { sellerAuth } from './auth.js'
import { API_BASE } from '../config.js'
import Notification from '../Notification.jsx'
import './Dashboard.css'

function SellerDashboard() {
  const [seller, setSeller] = useState(null)
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showUploadForm, setShowUploadForm] = useState(false)
  const [editingTrack, setEditingTrack] = useState(null)
  const [notification, setNotification] = useState(null)
  const [selectedTrack, setSelectedTrack] = useState(null)
  const [activeTab, setActiveTab] = useState('tracks') // 'tracks', 'sales', 'hire-requests'
  const [trackSales, setTrackSales] = useState([])
  const [salesLoading, setSalesLoading] = useState(false)
  const [salesStats, setSalesStats] = useState(null)
  const [hireRequests, setHireRequests] = useState([])
  const [hireRequestsLoading, setHireRequestsLoading] = useState(false)
  const [authChecking, setAuthChecking] = useState(true)

  const [formData, setFormData] = useState({
    title: '',
    genre: '',
    price: '',
    bpm: '',
    key: '',
    description: '',
    tags: '',
    audioFile: null, // Will be a File object
    imageFile: null, // Will be a File object
    imageUrl: '' // Fallback URL for images
  })
  const [audioPreview, setAudioPreview] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState('')

  const genres = ['Hip Hop', 'Trap', 'R&B', 'Pop', 'Drill', 'Afrobeats', 'Hyperpop', 'Electronic', 'Rock']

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
        
        setSeller(data.seller)
        sellerAuth.setSeller(data.seller) // Update local storage with latest data
        setAuthChecking(false)
        fetchMyTracks()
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

  useEffect(() => {
    if (activeTab === 'sales') {
      fetchSales()
      fetchSalesStats()
    } else if (activeTab === 'hire-requests') {
      fetchHireRequests()
    }
  }, [activeTab])

  const fetchMyTracks = async () => {
    try {
      setLoading(true)
      const res = await fetch(`${API_BASE}/api/tracks/my-tracks`, {
        credentials: 'include',
        mode: 'cors'
      })

      if (res.ok) {
        const data = await res.json()
        setTracks(data.tracks || [])
      } else if (res.status === 401) {
        sellerAuth.clearSeller()
        window.location.hash = '/sellers/login'
      }
    } catch (error) {
      console.error('Error fetching tracks:', error)
      showNotification('Error loading tracks', 'error')
    } finally {
      setLoading(false)
    }
  }

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target
    
    if (type === 'file') {
      const file = files && files[0]
      if (name === 'audioFile') {
        setFormData(prev => ({ ...prev, audioFile: file }))
        if (file) {
          const url = URL.createObjectURL(file)
          setAudioPreview(url)
        } else {
          setAudioPreview(null)
        }
      } else if (name === 'imageFile') {
        setFormData(prev => ({ ...prev, imageFile: file }))
        if (file) {
          const url = URL.createObjectURL(file)
          setImagePreview(url)
        } else {
          setImagePreview(null)
        }
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      // Validate audio file
      if (!formData.audioFile && !editingTrack) {
        showNotification('Please select an audio file', 'error')
        return
      }

      // Set uploading state
      setUploading(true)
      setUploadProgress('Preparing upload...')

      // Create FormData for file upload
      const formDataToSend = new FormData()
      
      setUploadProgress('Adding track information...')
      // Add text fields
      formDataToSend.append('title', formData.title)
      formDataToSend.append('genre', formData.genre)
      formDataToSend.append('price', formData.price)
      if (formData.bpm) formDataToSend.append('bpm', formData.bpm)
      if (formData.key) formDataToSend.append('key', formData.key)
      if (formData.description) formDataToSend.append('description', formData.description)
      
      // Add tags
      if (formData.tags) {
        const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(t => t)
        tagsArray.forEach(tag => formDataToSend.append('tags[]', tag))
      }
      
      // Add files
      if (formData.audioFile) {
        setUploadProgress('Uploading audio file to Cloudinary... This may take a moment.')
        formDataToSend.append('audioFile', formData.audioFile)
      }
      if (formData.imageFile) {
        setUploadProgress('Uploading image to Cloudinary...')
        formDataToSend.append('imageFile', formData.imageFile)
      } else if (formData.imageUrl && formData.imageUrl.trim()) {
        formDataToSend.append('imageUrl', formData.imageUrl.trim())
      }

      setUploadProgress('Processing your upload... Please wait.')
      let res
      if (editingTrack) {
        // Update existing track
        res = await fetch(`${API_BASE}/api/tracks/${editingTrack._id}`, {
          method: 'PUT',
          credentials: 'include',
          mode: 'cors',
          body: formDataToSend
        })
      } else {
        // Create new track
        res = await fetch(`${API_BASE}/api/tracks`, {
          method: 'POST',
          credentials: 'include',
          mode: 'cors',
          body: formDataToSend
        })
      }

      if (res.ok) {
        const data = await res.json()
        console.log('Track saved successfully:', data)
        setUploadProgress('')
        setUploading(false)
        showNotification(editingTrack ? 'Track updated successfully!' : 'Track uploaded successfully!')
        setShowUploadForm(false)
        setEditingTrack(null)
        resetForm()
        fetchMyTracks()
      } else {
        const errorData = await res.json()
        console.error('Error saving track:', errorData)
        setUploadProgress('')
        setUploading(false)
        showNotification(errorData.error || errorData.message || 'Failed to save track', 'error')
      }
    } catch (error) {
      console.error('Error saving track:', error)
      setUploadProgress('')
      setUploading(false)
      showNotification('Network error. Please try again.', 'error')
    }
  }

  const handleEdit = (track) => {
    setEditingTrack(track)
    // Clean up previous previews
    if (audioPreview) URL.revokeObjectURL(audioPreview)
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    
    setFormData({
      title: track.title || '',
      genre: track.genre || '',
      price: track.price?.toString() || '',
      bpm: track.bpm?.toString() || '',
      key: track.key || '',
      description: track.description || '',
      tags: track.tags?.join(', ') || '',
      audioFile: null, // Don't pre-fill file input
      imageFile: null,
      imageUrl: track.imageUrl || ''
    })
    setAudioPreview(null)
    setImagePreview(track.imageUrl || null)
    setShowUploadForm(true)
  }

  const handleDelete = async (trackId) => {
    if (!confirm('Are you sure you want to delete this track?')) return

    try {
      const res = await fetch(`${API_BASE}/api/tracks/${trackId}`, {
        method: 'DELETE',
        credentials: 'include',
        mode: 'cors'
      })

      if (res.ok) {
        showNotification('Track deleted successfully!')
        fetchMyTracks()
      } else {
        const errorData = await res.json()
        showNotification(errorData.error || 'Failed to delete track', 'error')
      }
    } catch (error) {
      console.error('Error deleting track:', error)
      showNotification('Network error. Please try again.', 'error')
    }
  }

  const toggleTrackStatus = async (track) => {
    try {
      const res = await fetch(`${API_BASE}/api/tracks/${track._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ isActive: !track.isActive })
      })

      if (res.ok) {
        showNotification(`Track ${track.isActive ? 'deactivated' : 'activated'} successfully!`)
        fetchMyTracks()
      } else {
        showNotification('Failed to update track status', 'error')
      }
    } catch (error) {
      console.error('Error updating track status:', error)
      showNotification('Network error. Please try again.', 'error')
    }
  }

  const resetForm = () => {
    // Clean up object URLs
    if (audioPreview) URL.revokeObjectURL(audioPreview)
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    
    setFormData({
      title: '',
      genre: '',
      price: '',
      bpm: '',
      key: '',
      description: '',
      tags: '',
      audioFile: null,
      imageFile: null,
      imageUrl: ''
    })
    setAudioPreview(null)
    setImagePreview(null)
  }

  const handleCancel = () => {
    setShowUploadForm(false)
    setEditingTrack(null)
    resetForm()
  }

  const handleLogout = () => {
    sellerAuth.clearSeller()
    window.location.hash = '/sellers/login'
  }

  const handleTrackClick = (track, e) => {
    // Don't open modal if clicking on action buttons
    if (e.target.closest('.track-actions') || e.target.closest('button')) {
      return
    }
    setSelectedTrack(track)
  }

  const closeTrackModal = () => {
    setSelectedTrack(null)
  }

  const fetchSales = async () => {
    try {
      setSalesLoading(true)
      const res = await fetch(`${API_BASE}/api/sellers/sales`, {
        credentials: 'include',
        mode: 'cors'
      })

      if (res.ok) {
        const data = await res.json()
        setTrackSales(data.trackSales || [])
        setSalesStats(data.stats || null)
      } else if (res.status === 401) {
        sellerAuth.clearSeller()
        window.location.hash = '/sellers/login'
      }
    } catch (error) {
      console.error('Error fetching sales:', error)
      showNotification('Error loading sales', 'error')
    } finally {
      setSalesLoading(false)
    }
  }

  const fetchSalesStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/sellers/sales/stats`, {
        credentials: 'include',
        mode: 'cors'
      })

      if (res.ok) {
        const data = await res.json()
        setSalesStats(data)
      }
    } catch (error) {
      console.error('Error fetching sales stats:', error)
    }
  }

  const fetchHireRequests = async () => {
    try {
      setHireRequestsLoading(true)
      const res = await fetch(`${API_BASE}/api/hire-requests/seller`, {
        credentials: 'include',
        mode: 'cors'
      })

      if (res.ok) {
        const data = await res.json()
        setHireRequests(data.hireRequests || [])
      } else if (res.status === 401) {
        sellerAuth.clearSeller()
        window.location.hash = '/sellers/login'
      }
    } catch (error) {
      console.error('Error fetching hire requests:', error)
      showNotification('Error loading hire requests', 'error')
    } finally {
      setHireRequestsLoading(false)
    }
  }

  const handleAcceptHireRequest = async (requestId) => {
    try {
      const res = await fetch(`${API_BASE}/api/hire-requests/seller/${requestId}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ responseMessage: '' })
      })

      if (res.ok) {
        showNotification('Hire request accepted successfully!')
        fetchHireRequests()
      } else {
        const errorData = await res.json()
        showNotification(errorData.error || 'Failed to accept request', 'error')
      }
    } catch (error) {
      console.error('Error accepting hire request:', error)
      showNotification('Network error. Please try again.', 'error')
    }
  }

  const handleDeclineHireRequest = async (requestId) => {
    try {
      const res = await fetch(`${API_BASE}/api/hire-requests/seller/${requestId}/decline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ responseMessage: '' })
      })

      if (res.ok) {
        showNotification('Hire request declined')
        fetchHireRequests()
      } else {
        const errorData = await res.json()
        showNotification(errorData.error || 'Failed to decline request', 'error')
      }
    } catch (error) {
      console.error('Error declining hire request:', error)
      showNotification('Network error. Please try again.', 'error')
    }
  }

  // Show loading state while checking authentication
  if (authChecking || !seller) {
    return (
      <div className="seller-dashboard">
        <NavBar />
        <main className="dashboard-main">
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            minHeight: '50vh',
            color: '#eaeaf0'
          }}>
            <div className="loading">Verifying authentication...</div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="seller-dashboard">
      {notification && (
        <Notification
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}
      <NavBar />
      <main className="dashboard-main">
        <div className="dashboard-header">
          <div className="dashboard-header-content">
            <div>
              <h1>Musician Dashboard</h1>
              <p>Welcome back, {seller.name} 🎵</p>
            </div>
            <a href="#/sellers/profile" className="dashboard-profile-link">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              View Profile
            </a>
          </div>
          <div className="dashboard-actions">
            {activeTab === 'tracks' && (
              <button className="btn-primary" onClick={() => { setShowUploadForm(true); setEditingTrack(null); resetForm() }}>
                Upload Track
              </button>
            )}
            <button className="btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`dashboard-tab ${activeTab === 'tracks' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('tracks')
              setShowUploadForm(false)
              setEditingTrack(null)
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18V5l12-2v13"/>
              <circle cx="6" cy="18" r="3"/>
              <circle cx="18" cy="16" r="3"/>
            </svg>
            My Tracks
          </button>
          <button
            className={`dashboard-tab ${activeTab === 'sales' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('sales')
              setShowUploadForm(false)
              setEditingTrack(null)
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            Sales
            {salesStats && salesStats.tracksSold > 0 && (
              <span className="tab-badge">{salesStats.tracksSold}</span>
            )}
          </button>
          <button
            className={`dashboard-tab ${activeTab === 'hire-requests' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('hire-requests')
              setShowUploadForm(false)
              setEditingTrack(null)
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
            </svg>
            Hire Requests
            {hireRequests.filter(r => r.status === 'pending').length > 0 && (
              <span className="tab-badge">{hireRequests.filter(r => r.status === 'pending').length}</span>
            )}
          </button>
        </div>

        {showUploadForm && (
          <div className="dashboard-form-container">
            <div className="dashboard-form-card">
              <div className="form-card-header">
                <h2>{editingTrack ? 'Edit Track' : 'Upload New Track'}</h2>
                <button 
                  type="button"
                  className="form-close-btn"
                  onClick={handleCancel}
                  aria-label="Close form"
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmit} className="dashboard-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Track Title *</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., Midnight Drive"
                    />
                  </div>
                  <div className="form-group">
                    <label>Genre *</label>
                    <select
                      name="genre"
                      value={formData.genre}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Genre</option>
                      {genres.map(genre => (
                        <option key={genre} value={genre}>{genre}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Price ($) *</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      placeholder="19.99"
                    />
                  </div>
                  <div className="form-group">
                    <label>BPM</label>
                    <input
                      type="number"
                      name="bpm"
                      value={formData.bpm}
                      onChange={handleInputChange}
                      placeholder="140"
                    />
                  </div>
                  <div className="form-group">
                    <label>Key</label>
                    <input
                      type="text"
                      name="key"
                      value={formData.key}
                      onChange={handleInputChange}
                      placeholder="C#m"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Describe your track..."
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Audio File * {formData.audioFile && `(${formData.audioFile.name})`}</label>
                    <input
                      type="file"
                      name="audioFile"
                      accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac"
                      onChange={handleInputChange}
                      required={!editingTrack}
                    />
                    {audioPreview && (
                      <audio 
                        controls 
                        src={audioPreview} 
                        style={{ width: '100%', marginTop: '0.5rem' }}
                      />
                    )}
                    {editingTrack && !formData.audioFile && (
                      <small style={{ color: '#888', display: 'block', marginTop: '0.5rem' }}>
                        Leave empty to keep current audio file
                      </small>
                    )}
                    <small style={{ color: '#888', display: 'block', marginTop: '0.5rem' }}>
                      Supported formats: MP3, WAV, OGG, M4A, AAC, FLAC (max 50MB)
                    </small>
                  </div>
                  <div className="form-group">
                    <label>Cover Image {formData.imageFile && `(${formData.imageFile.name})`}</label>
                    <input
                      type="file"
                      name="imageFile"
                      accept="image/*"
                      onChange={handleInputChange}
                    />
                    {imagePreview && (
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        style={{ 
                          width: '100%', 
                          maxHeight: '200px', 
                          objectFit: 'cover', 
                          borderRadius: '8px',
                          marginTop: '0.5rem' 
                        }}
                      />
                    )}
                    <input
                      type="url"
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={handleInputChange}
                      placeholder="Or enter image URL"
                      style={{ marginTop: '0.5rem' }}
                    />
                    <small style={{ color: '#888', display: 'block', marginTop: '0.5rem' }}>
                      Upload an image or provide a URL (JPG, PNG, WEBP, max 5MB)
                    </small>
                  </div>
                </div>

                <div className="form-group">
                  <label>Tags (comma-separated)</label>
                  <input
                    type="text"
                    name="tags"
                    value={formData.tags}
                    onChange={handleInputChange}
                    placeholder="dark, trap, aggressive"
                  />
                </div>

                {uploadProgress && (
                  <div style={{
                    padding: '1rem',
                    background: '#1a1a1b',
                    border: '1px solid #2a2a2b',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{
                      width: '20px',
                      height: '20px',
                      border: '3px solid #2a2a2b',
                      borderTopColor: '#6366f1',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }}></div>
                    <span style={{ color: '#eaeaf0', fontSize: '0.9rem' }}>{uploadProgress}</span>
                  </div>
                )}
                <div className="form-actions">
                  <button 
                    type="submit" 
                    className="btn-primary"
                    disabled={uploading}
                    style={{ 
                      opacity: uploading ? 0.6 : 1,
                      cursor: uploading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {uploading ? (
                      <>
                        <span style={{ 
                          display: 'inline-block',
                          width: '16px',
                          height: '16px',
                          border: '2px solid #ffffff40',
                          borderTopColor: '#ffffff',
                          borderRadius: '50%',
                          animation: 'spin 0.8s linear infinite',
                          marginRight: '0.5rem',
                          verticalAlign: 'middle'
                        }}></span>
                        {editingTrack ? 'Updating...' : 'Uploading...'}
                      </>
                    ) : (
                      editingTrack ? 'Update Track' : 'Upload Track'
                    )}
                  </button>
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    onClick={handleCancel}
                    disabled={uploading}
                    style={{ 
                      opacity: uploading ? 0.6 : 1,
                      cursor: uploading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="dashboard-content">
          {/* Tracks Tab */}
          {activeTab === 'tracks' && (
            <div className="dashboard-section">
              <h2>My Tracks ({tracks.length})</h2>
            {loading ? (
              <div className="loading">Loading tracks...</div>
            ) : tracks.length === 0 ? (
              <div className="empty-state">
                <p>You haven't uploaded any tracks yet.</p>
                <button className="btn-primary" onClick={() => setShowUploadForm(true)}>
                  Upload Your First Track
                </button>
              </div>
            ) : (
              <div className="tracks-grid">
                {tracks.map(track => (
                  <div 
                    key={track._id} 
                    className="track-card track-card-clickable"
                    onClick={(e) => handleTrackClick(track, e)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="track-card-image">
                      {track.imageUrl ? (
                        <img src={track.imageUrl} alt={track.title} />
                      ) : (
                        <div className="track-placeholder">No Image</div>
                      )}
                      <div className="track-status-badge">
                        {track.isActive ? (
                          <span className="badge-active">Active</span>
                        ) : (
                          <span className="badge-inactive">Inactive</span>
                        )}
                      </div>
                      <div className="track-play-overlay">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.9)" opacity="0.9"/>
                          <path d="M10 8l6 4-6 4V8z" fill="rgba(0,0,0,0.8)"/>
                        </svg>
                      </div>
                    </div>
                    <div className="track-card-content">
                      <h3>{track.title}</h3>
                      <p className="track-genre">{track.genre}</p>
                      <div className="track-meta">
                        {track.bpm && <span>{track.bpm} BPM</span>}
                        {track.key && <span>{track.key}</span>}
                      </div>
                      <div className="track-price">${track.price.toFixed(2)}</div>
                      {track.description && (
                        <p className="track-description">{track.description}</p>
                      )}
                      <div className="track-actions" onClick={(e) => e.stopPropagation()}>
                        <button className="btn-small" onClick={() => handleEdit(track)}>
                          Edit
                        </button>
                        <button 
                          className="btn-small btn-secondary" 
                          onClick={() => toggleTrackStatus(track)}
                        >
                          {track.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button 
                          className="btn-small btn-danger" 
                          onClick={() => handleDelete(track._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            </div>
          )}

          {/* Sales Tab */}
          {activeTab === 'sales' && (
            <SalesTab 
              trackSales={trackSales} 
              stats={salesStats} 
              loading={salesLoading}
            />
          )}

          {/* Hire Requests Tab */}
          {activeTab === 'hire-requests' && (
            <HireRequestsTab
              hireRequests={hireRequests}
              loading={hireRequestsLoading}
              onAccept={handleAcceptHireRequest}
              onDecline={handleDeclineHireRequest}
            />
          )}
        </div>
      </main>
      <Footer />
      
      {/* Track Detail Modal */}
      {selectedTrack && (
        <TrackDetailModal track={selectedTrack} onClose={closeTrackModal} />
      )}
    </div>
  )
}

// Track Detail Modal Component
function TrackDetailModal({ track, onClose }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [audioError, setAudioError] = useState(null)
  const [audioLoading, setAudioLoading] = useState(true)
  const [showLearnMore, setShowLearnMore] = useState(false)
  const audioRef = useRef(null)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => {
      setDuration(audio.duration)
      setAudioLoading(false)
    }
    const handleEnd = () => setIsPlaying(false)
    const handleError = (e) => {
      console.error('Audio error:', e)
      setAudioError('Failed to load audio. Please check if the URL is accessible and supports CORS.')
      setAudioLoading(false)
      setIsPlaying(false)
    }
    const handleLoadStart = () => {
      setAudioLoading(true)
      setAudioError(null)
    }
    const handleCanPlay = () => {
      setAudioLoading(false)
      setAudioError(null)
    }

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)
    audio.addEventListener('ended', handleEnd)
    audio.addEventListener('error', handleError)
    audio.addEventListener('loadstart', handleLoadStart)
    audio.addEventListener('canplay', handleCanPlay)

    // Try to load the audio
    audio.load()

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
      audio.removeEventListener('ended', handleEnd)
      audio.removeEventListener('error', handleError)
      audio.removeEventListener('loadstart', handleLoadStart)
      audio.removeEventListener('canplay', handleCanPlay)
    }
  }, [track.audioFile])

  useEffect(() => {
    // Close on Escape key
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    document.body.style.overflow = 'hidden'
    
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const togglePlay = async () => {
    if (audioRef.current) {
      try {
        if (isPlaying) {
          audioRef.current.pause()
          setIsPlaying(false)
        } else {
          await audioRef.current.play()
          setIsPlaying(true)
        }
      } catch (error) {
        console.error('Play error:', error)
        setAudioError('Unable to play audio. The browser may have blocked autoplay or the file is not accessible.')
        setIsPlaying(false)
      }
    }
  }

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const percentage = clickX / rect.width
    if (audioRef.current && duration) {
      audioRef.current.currentTime = percentage * duration
      setCurrentTime(percentage * duration)
    }
  }

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (!track) return null

  return (
    <>
      <div className="track-modal-overlay" onClick={onClose}></div>
      <div className="track-modal">
        <button className="track-modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        
        <div className="track-modal-content">
          <div className="track-modal-image">
            {track.imageUrl ? (
              <img src={track.imageUrl} alt={track.title} />
            ) : (
              <div className="track-modal-placeholder">No Image</div>
            )}
          </div>

          <div className="track-modal-info">
            <h1 className="track-modal-title">{track.title}</h1>
            <p className="track-modal-genre">{track.genre}</p>

            <div className="track-modal-meta">
              <div className="track-modal-meta-item">
                <span className="track-modal-meta-label">Price:</span>
                <span className="track-modal-meta-value">${track.price.toFixed(2)}</span>
              </div>
              {track.bpm && (
                <div className="track-modal-meta-item">
                  <span className="track-modal-meta-label">BPM:</span>
                  <span className="track-modal-meta-value">{track.bpm}</span>
                </div>
              )}
              {track.key && (
                <div className="track-modal-meta-item">
                  <span className="track-modal-meta-label">Key:</span>
                  <span className="track-modal-meta-value">{track.key}</span>
                </div>
              )}
              <div className="track-modal-meta-item">
                <span className="track-modal-meta-label">Status:</span>
                <span className={`track-modal-meta-value ${track.isActive ? 'status-active' : 'status-inactive'}`}>
                  {track.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            {track.description && (
              <div className="track-modal-description">
                <h3>Description</h3>
                <p>{track.description}</p>
              </div>
            )}

            {track.tags && track.tags.length > 0 && (
              <div className="track-modal-tags">
                <h3>Tags</h3>
                <div className="track-tags-list">
                  {track.tags.map((tag, idx) => (
                    <span key={idx} className="track-tag">{tag}</span>
                  ))}
                </div>
              </div>
            )}

            {track.audioFile && (
              <div className="track-modal-player">
                <h3>Preview</h3>
                <div className="audio-player">
                  <button 
                    className="audio-play-btn" 
                    onClick={togglePlay} 
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    disabled={audioLoading || !!audioError}
                  >
                    {audioLoading ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="audio-loading">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" strokeDasharray="31.416" strokeDashoffset="31.416">
                          <animate attributeName="stroke-dasharray" dur="2s" values="0 31.416;15.708 15.708;0 31.416;0 31.416" repeatCount="indefinite"/>
                          <animate attributeName="stroke-dashoffset" dur="2s" values="0;-15.708;-31.416;-31.416" repeatCount="indefinite"/>
                        </circle>
                      </svg>
                    ) : isPlaying ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                      </svg>
                    ) : (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z"/>
                      </svg>
                    )}
                  </button>
                  
                  <div className="audio-controls">
                    <div className="audio-progress-bar" onClick={handleSeek}>
                      <div 
                        className="audio-progress-fill" 
                        style={{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }}
                      ></div>
                    </div>
                    <div className="audio-time">
                      <span>{formatTime(currentTime)}</span>
                      <span>{formatTime(duration)}</span>
                    </div>
                  </div>
                  
                  <audio 
                    ref={audioRef} 
                    src={track.audioFile} 
                    preload="metadata"
                    crossOrigin="anonymous"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />
                </div>
                
                {audioError && (
                  <div className="audio-error-container">
                    <div className="audio-error-header">
                      <div className="audio-error-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                          <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      </div>
                      <div className="audio-error-content">
                        <h4 className="audio-error-title">Audio Failed to Load</h4>
                        <p className="audio-error-message">{audioError}</p>
                        <div className="audio-error-url">
                          <span className="audio-url-label">Audio URL:</span>
                          <a 
                            href={track.audioFile} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="audio-url-link"
                          >
                            {track.audioFile.length > 50 ? track.audioFile.substring(0, 50) + '...' : track.audioFile}
                          </a>
                        </div>
                      </div>
                    </div>
                    
                    <button 
                      className="learn-more-btn"
                      onClick={() => setShowLearnMore(!showLearnMore)}
                    >
                      <span>Learn More</span>
                      <svg 
                        width="16" 
                        height="16" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        xmlns="http://www.w3.org/2000/svg"
                        style={{ transform: showLearnMore ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                      >
                        <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>

                    {showLearnMore && (
                      <div className="learn-more-content">
                        <div className="learn-more-section">
                          <h5 className="learn-more-section-title">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                              <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                            Why This Happens
                          </h5>
                          <ul className="learn-more-list">
                            <li>This is a <strong>webpage URL</strong>, not a direct audio file link</li>
                            <li>Services like Epidemic Sound require <strong>login/authentication</strong> to access files</li>
                            <li>These platforms don't allow <strong>CORS</strong> (Cross-Origin Resource Sharing) from external websites</li>
                            <li>Your browser blocks access to protected resources from other domains</li>
                          </ul>
                        </div>

                        <div className="learn-more-section">
                          <h5 className="learn-more-section-title">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                              <path d="M9 11l3 3L22 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            What You Need
                          </h5>
                          <ul className="learn-more-list">
                            <li>A <strong>direct link</strong> to an audio file (ends in .mp3, .wav, or .ogg)</li>
                            <li>The file must be <strong>publicly accessible</strong> (no login required)</li>
                            <li>The hosting server must allow <strong>CORS requests</strong></li>
                            <li><strong>Test it:</strong> Open the URL in a new tab - if it plays or downloads immediately, it will work here</li>
                          </ul>
                        </div>

                        <div className="learn-more-section">
                          <h5 className="learn-more-section-title">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="2"/>
                              <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2"/>
                              <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2"/>
                              <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2"/>
                            </svg>
                            How to Fix It
                          </h5>
                          <ol className="learn-more-list learn-more-numbered">
                            <li><strong>Download</strong> your audio file from the original source (if you have the rights)</li>
                            <li><strong>Upload</strong> it to a hosting service that supports direct file access:
                              <ul>
                                <li><a href="https://cloudinary.com" target="_blank" rel="noopener noreferrer">Cloudinary</a> (free tier available)</li>
                                <li><a href="https://aws.amazon.com/s3/" target="_blank" rel="noopener noreferrer">AWS S3</a> (pay as you go)</li>
                                <li>Your own web server with CORS enabled</li>
                              </ul>
                            </li>
                            <li><strong>Get the direct URL</strong> to your uploaded file (e.g., <code>https://cdn.example.com/my-track.mp3</code>)</li>
                            <li><strong>Use that direct URL</strong> in your track's audio file field</li>
                          </ol>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                {!audioError && (
                  <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#888' }}>
                    <a href={track.audioFile} target="_blank" rel="noopener noreferrer" style={{ color: '#6366f1' }}>
                      Open audio in new tab ↗
                    </a>
                  </div>
                )}
              </div>
            )}

            {!track.audioFile && (
              <div className="track-modal-no-audio">
                <p>Audio file not available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

// Sales Tab Component
function SalesTab({ trackSales, stats, loading }) {
  const [expandedTracks, setExpandedTracks] = useState(new Set())

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const toggleTrack = (trackId) => {
    setExpandedTracks(prev => {
      const newSet = new Set(prev)
      if (newSet.has(trackId)) {
        newSet.delete(trackId)
      } else {
        newSet.add(trackId)
      }
      return newSet
    })
  }

  if (loading) {
    return (
      <div className="dashboard-section">
        <div className="loading">Loading sales...</div>
      </div>
    )
  }

  return (
    <div className="dashboard-section">
      <div className="sales-header">
        <h2>Sales & Earnings</h2>
        {stats && (
          <div className="sales-stats">
            <div className="stat-card">
              <div className="stat-label">Tracks Sold</div>
              <div className="stat-value">{stats.tracksSold || 0}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Sales</div>
              <div className="stat-value">{stats.totalSales || 0}</div>
            </div>
            <div className="stat-card stat-card-earnings">
              <div className="stat-label">Total Earnings</div>
              <div className="stat-value">${(stats.totalEarnings || 0).toFixed(2)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Avg Per Sale</div>
              <div className="stat-value">${(stats.averageOrderValue || 0).toFixed(2)}</div>
            </div>
          </div>
        )}
      </div>

      {trackSales.length === 0 ? (
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '1rem', opacity: 0.5 }}>
            <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
          </svg>
          <p>No sales yet</p>
          <p style={{ color: '#888', fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Your track sales will appear here when customers purchase your tracks.
          </p>
        </div>
      ) : (
        <div className="track-sales-list">
          {trackSales.map((trackSale) => {
            const isExpanded = expandedTracks.has(trackSale.track._id.toString())
            
            return (
              <div key={trackSale.track._id} className="track-sale-card">
                <div className="track-sale-header" onClick={() => toggleTrack(trackSale.track._id)}>
                  <div className="track-sale-info">
                    <div className="track-sale-image">
                      {trackSale.track.imageUrl ? (
                        <img src={trackSale.track.imageUrl} alt={trackSale.track.title} />
                      ) : (
                        <div className="track-sale-placeholder">🎵</div>
                      )}
                    </div>
                    <div className="track-sale-details">
                      <h3 className="track-sale-title">{trackSale.track.title}</h3>
                      <div className="track-sale-meta">
                        <span className="track-sale-genre">{trackSale.track.genre}</span>
                        {trackSale.track.bpm && <span>{trackSale.track.bpm} BPM</span>}
                        {trackSale.track.key && <span>{trackSale.track.key}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="track-sale-stats">
                    <div className="track-sale-stat">
                      <span className="track-stat-label">Sales</span>
                      <span className="track-stat-value">{trackSale.saleCount}</span>
                    </div>
                    <div className="track-sale-stat track-sale-earnings">
                      <span className="track-stat-label">Earnings</span>
                      <span className="track-stat-value">${trackSale.totalEarnings.toFixed(2)}</span>
                    </div>
                    <button className="track-sale-toggle">
                      <svg 
                        width="20" 
                        height="20" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="currentColor"
                        style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                      >
                        <path d="M6 9l6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="track-sale-buyers">
                    <div className="track-sale-buyers-header">
                      <h4>Buyers ({trackSale.sales.length})</h4>
                    </div>
                    <div className="buyers-list">
                      {trackSale.sales.map((sale, idx) => (
                        <div key={idx} className="buyer-sale-item">
                          <div className="buyer-sale-buyer">
                            <div className="buyer-avatar-small">
                              {(sale.buyer.name || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="buyer-name">{sale.buyer.name}</div>
                              <div className="buyer-email">{sale.buyer.email}</div>
                            </div>
                          </div>
                          <div className="buyer-sale-details">
                            <div className="buyer-sale-order">Order: {sale.orderId}</div>
                            <div className="buyer-sale-date">{formatDate(sale.purchaseDate)}</div>
                          </div>
                          <div className="buyer-sale-price">${sale.price.toFixed(2)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// Hire Requests Tab Component
function HireRequestsTab({ hireRequests, loading, onAccept, onDecline }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (status) => {
    const statusStyles = {
      pending: { bg: '#f59e0b', label: 'Pending' },
      accepted: { bg: '#10b981', label: 'Accepted' },
      declined: { bg: '#ef4444', label: 'Declined' },
      completed: { bg: '#6366f1', label: 'Completed' },
      cancelled: { bg: '#6b7280', label: 'Cancelled' }
    }
    const style = statusStyles[status] || statusStyles.pending
    return (
      <span className="status-badge" style={{ background: style.bg }}>
        {style.label}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="dashboard-section">
        <div className="loading">Loading hire requests...</div>
      </div>
    )
  }

  const pendingRequests = hireRequests.filter(r => r.status === 'pending')
  const otherRequests = hireRequests.filter(r => r.status !== 'pending')

  return (
    <div className="dashboard-section">
      <h2>Hire Requests</h2>
      
      {hireRequests.length === 0 ? (
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '1rem', opacity: 0.5 }}>
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
          </svg>
          <p>No hire requests yet</p>
          <p style={{ color: '#888', fontSize: '0.9rem', marginTop: '0.5rem' }}>
            When customers want to hire you, their requests will appear here.
          </p>
        </div>
      ) : (
        <>
          {pendingRequests.length > 0 && (
            <div className="hire-requests-section">
              <h3 className="requests-section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M12 6v6l4 2"/>
                </svg>
                Pending Requests ({pendingRequests.length})
              </h3>
              <div className="hire-requests-list">
                {pendingRequests.map((request) => (
                  <div key={request._id} className="hire-request-card hire-request-pending">
                    <div className="hire-request-header">
                      <div className="hire-request-buyer">
                        <div className="buyer-avatar">
                          {(request.buyerId?.name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="buyer-name">{request.buyerId?.name || 'Unknown Buyer'}</div>
                          <div className="buyer-email">{request.buyerId?.email || 'N/A'}</div>
                        </div>
                      </div>
                      {getStatusBadge(request.status)}
                    </div>
                    
                    <div className="hire-request-message">
                      <strong>Message:</strong>
                      <p>{request.message}</p>
                    </div>

                    {request.projectDetails && (
                      <div className="hire-request-details">
                        <strong>Project Details:</strong>
                        <p>{request.projectDetails}</p>
                      </div>
                    )}

                    <div className="hire-request-meta">
                      {request.budget && (
                        <div className="meta-item">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <line x1="12" y1="1" x2="12" y2="23"/>
                            <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
                          </svg>
                          <span>Budget: ${request.budget.toFixed(2)}</span>
                        </div>
                      )}
                      {request.deadline && (
                        <div className="meta-item">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <circle cx="12" cy="12" r="10"/>
                            <polyline points="12 6 12 12 16 14"/>
                          </svg>
                          <span>Deadline: {formatDate(request.deadline)}</span>
                        </div>
                      )}
                      <div className="meta-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <circle cx="12" cy="12" r="10"/>
                          <polyline points="12 6 12 12 16 14"/>
                        </svg>
                        <span>Requested: {formatDate(request.createdAt)}</span>
                      </div>
                    </div>

                    <div className="hire-request-actions">
                      <button 
                        className="btn-accept"
                        onClick={() => onAccept(request._id)}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                        Accept
                      </button>
                      <button 
                        className="btn-decline"
                        onClick={() => onDecline(request._id)}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <line x1="18" y1="6" x2="6" y2="18"/>
                          <line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {otherRequests.length > 0 && (
            <div className="hire-requests-section">
              <h3 className="requests-section-title">
                Other Requests ({otherRequests.length})
              </h3>
              <div className="hire-requests-list">
                {otherRequests.map((request) => (
                  <div key={request._id} className="hire-request-card">
                    <div className="hire-request-header">
                      <div className="hire-request-buyer">
                        <div className="buyer-avatar">
                          {(request.buyerId?.name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="buyer-name">{request.buyerId?.name || 'Unknown Buyer'}</div>
                          <div className="buyer-email">{request.buyerId?.email || 'N/A'}</div>
                        </div>
                      </div>
                      {getStatusBadge(request.status)}
                    </div>
                    
                    <div className="hire-request-message">
                      <strong>Message:</strong>
                      <p>{request.message}</p>
                    </div>

                    {request.responseMessage && (
                      <div className="hire-request-response">
                        <strong>Your Response:</strong>
                        <p>{request.responseMessage}</p>
                      </div>
                    )}

                    <div className="hire-request-meta">
                      {request.budget && (
                        <div className="meta-item">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <line x1="12" y1="1" x2="12" y2="23"/>
                            <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
                          </svg>
                          <span>Budget: ${request.budget.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="meta-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <circle cx="12" cy="12" r="10"/>
                          <polyline points="12 6 12 12 16 14"/>
                        </svg>
                        <span>
                          {request.status === 'accepted' || request.status === 'declined' 
                            ? `Responded: ${request.respondedAt ? formatDate(request.respondedAt) : 'N/A'}`
                            : `Requested: ${formatDate(request.createdAt)}`
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default SellerDashboard

