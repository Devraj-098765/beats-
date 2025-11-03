import { useState, useMemo, useEffect } from 'react'
import './Musicians.css'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'
import Notification from './Notification.jsx'
import { auth } from './auth.js'

const roles = [
  'All',
  'Producer',
  'Vocalist',
  'Engineer',
  'Composer',
  'Songwriter',
  'Mixer',
  'Mastering'
]

// Default placeholder image
const defaultAvatar = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=800&auto=format&fit=crop'

function Musicians() {
  const [sortBy, setSortBy] = useState('popular')
  const [selectedRole, setSelectedRole] = useState('All')
  const [musicians, setMusicians] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLocation, setSelectedLocation] = useState('All Locations')
  const [notification, setNotification] = useState(null)
  const [showHireModal, setShowHireModal] = useState(false)
  const [selectedMusician, setSelectedMusician] = useState(null)
  const [hireMessage, setHireMessage] = useState('')
  const [hireBudget, setHireBudget] = useState('')
  const [hireDeadline, setHireDeadline] = useState('')

  useEffect(() => {
    fetchMusicians()
  }, [searchQuery, selectedLocation])

  const fetchMusicians = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchQuery.trim()) params.append('search', searchQuery.trim())
      if (selectedLocation !== 'All Locations') params.append('location', selectedLocation)

      const res = await fetch(`http://localhost:3000/api/sellers/all?${params.toString()}`, {
        credentials: 'include',
        mode: 'cors'
      })

      if (res.ok) {
        const data = await res.json()
        setMusicians(data.sellers || [])
      }
    } catch (error) {
      console.error('Error fetching musicians:', error)
      showNotification('Error loading musicians', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleHire = (musician) => {
    const user = auth.getUser()
    if (!user) {
      showNotification('Please login to hire a musician', 'info')
      setTimeout(() => {
        window.location.hash = '/login'
      }, 2000)
      return
    }
    setSelectedMusician(musician)
    setShowHireModal(true)
  }

  const handleSubmitHireRequest = async (e) => {
    e.preventDefault()
    if (!selectedMusician) return

    const user = auth.getUser()
    if (!user) {
      showNotification('Please login first', 'error')
      return
    }

    try {
      const res = await fetch('http://localhost:3000/api/hire-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({
          sellerId: selectedMusician._id,
          message: hireMessage,
          budget: hireBudget ? parseFloat(hireBudget) : null,
          deadline: hireDeadline || null
        })
      })

      if (res.ok) {
        showNotification('Hire request sent successfully!')
        setShowHireModal(false)
        setHireMessage('')
        setHireBudget('')
        setHireDeadline('')
        setSelectedMusician(null)
      } else {
        const errorData = await res.json()
        showNotification(errorData.error || 'Failed to send hire request', 'error')
      }
    } catch (error) {
      console.error('Error sending hire request:', error)
      showNotification('Network error. Please try again.', 'error')
    }
  }

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  const sortedMusicians = useMemo(() => {
    let filtered = selectedRole === 'All' 
      ? [...musicians] 
      : musicians.filter(m => m.role === selectedRole)
    
    switch(sortBy) {
      case 'popular':
        return filtered.sort((a, b) => (b.followersNum || 0) - (a.followersNum || 0))
      case 'rating':
        return [...filtered].sort((a, b) => (b.rating || 0) - (a.rating || 0))
      case 'most-tracks':
        return [...filtered].sort((a, b) => (b.tracks || 0) - (a.tracks || 0))
      case 'price-low':
        return [...filtered].sort((a, b) => (a.priceNum || 0) - (b.priceNum || 0))
      case 'price-high':
        return [...filtered].sort((a, b) => (b.priceNum || 0) - (a.priceNum || 0))
      default:
        return filtered
    }
  }, [sortBy, selectedRole, musicians])
  return (
    <>
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
      <div className="musicians">
        <NavBar />
        <main className="musicians-main">
          <div className="musicians-container">
            <div className="musicians-head">
              <div>
                <h1>Find Musicians</h1>
                <p className="musicians-subtitle">Hire talented creators to bring your vision to life</p>
              </div>
              <div className="musicians-stats">
                <span>{loading ? 'Loading...' : `${sortedMusicians.length} musicians available`}</span>
              </div>
            </div>

            <div className="musicians-roles">
              {roles.map((role, i) => (
                <button 
                  key={i} 
                  className={`musicians-role-btn${selectedRole === role ? ' is-active' : ''}`}
                  onClick={() => setSelectedRole(role)}
                >
                  {role}
                </button>
              ))}
            </div>

            <div className="musicians-filters">
              <div className="musicians-search">
                <span className="musicians-search__icon">🔍</span>
                <input 
                  className="musicians-search__input" 
                  placeholder="Search musicians, locations, or genres..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="musicians-filter-group">
                <select 
                  className="musicians-filter-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="popular">Sort by: Popular</option>
                  <option value="rating">Sort by: Rating</option>
                  <option value="most-tracks">Sort by: Most Tracks</option>
                  <option value="price-low">Sort by: Price: Low to High</option>
                  <option value="price-high">Sort by: Price: High to Low</option>
                </select>
                <select 
                  className="musicians-filter-select"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                >
                  <option>All Locations</option>
                  <option>Los Angeles</option>
                  <option>New York</option>
                  <option>Atlanta</option>
                  <option>London</option>
                  <option>International</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="musicians-loading">Loading musicians...</div>
            ) : sortedMusicians.length === 0 ? (
              <div className="musicians-empty">
                <p>No musicians found. Try adjusting your filters.</p>
              </div>
            ) : (
              <div className="musicians-grid">
                {sortedMusicians.map((musician) => (
                  <article key={musician._id} className="musicians-item">
                    <div className="musicians-avatar">
                      <img 
                        src={musician.profileImage || defaultAvatar} 
                        alt={musician.name}
                        onError={(e) => {
                          e.target.src = defaultAvatar
                        }}
                      />
                      <div className="musicians-status"></div>
                    </div>
                    <div className="musicians-info">
                      <div className="musicians-header">
                        <h3 className="musicians-name">{musician.name}</h3>
                        <div className="musicians-rating">
                          <span className="musicians-star">⭐</span>
                          <span>{musician.rating?.toFixed(1) || '4.5'}</span>
                        </div>
                      </div>
                      <div className="musicians-role">{musician.role || 'Producer'}</div>
                      <div className="musicians-location">📍 {musician.location || 'Location not set'}</div>
                      
                      {musician.bio && (
                        <div className="musicians-bio">{musician.bio.substring(0, 100)}...</div>
                      )}

                      <div className="musicians-genres">
                        {musician.genres && musician.genres.length > 0 ? (
                          musician.genres.slice(0, 3).map((genre, i) => (
                            <span key={i} className="musicians-genre-tag">{genre}</span>
                          ))
                        ) : (
                          <span className="musicians-genre-tag">Various Genres</span>
                        )}
                      </div>

                      <div className="musicians-stats-row">
                        <div className="musicians-stat">
                          <span className="musicians-stat-value">{musician.tracks || 0}</span>
                          <span className="musicians-stat-label">Tracks</span>
                        </div>
                        <div className="musicians-stat">
                          <span className="musicians-stat-value">{musician.followers || '0'}</span>
                          <span className="musicians-stat-label">Followers</span>
                        </div>
                      </div>

                      <div className="musicians-footer">
                        <div className="musicians-price">{musician.price || 'Contact for pricing'}</div>
                        <button 
                          className="musicians-hire-btn"
                          onClick={() => handleHire(musician)}
                        >
                          Hire
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>

      {/* Hire Request Modal */}
      {showHireModal && selectedMusician && (
        <div className="hire-modal-overlay" onClick={() => setShowHireModal(false)}>
          <div className="hire-modal" onClick={(e) => e.stopPropagation()}>
            <div className="hire-modal-header">
              <h2>Hire {selectedMusician.name}</h2>
              <button className="hire-modal-close" onClick={() => setShowHireModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmitHireRequest}>
              <div className="hire-modal-body">
                <div className="hire-form-group">
                  <label>Message *</label>
                  <textarea
                    value={hireMessage}
                    onChange={(e) => setHireMessage(e.target.value)}
                    placeholder="Tell the musician about your project..."
                    required
                    rows="4"
                  />
                </div>
                <div className="hire-form-group">
                  <label>Budget (Optional)</label>
                  <input
                    type="number"
                    value={hireBudget}
                    onChange={(e) => setHireBudget(e.target.value)}
                    placeholder="$0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="hire-form-group">
                  <label>Deadline (Optional)</label>
                  <input
                    type="date"
                    value={hireDeadline}
                    onChange={(e) => setHireDeadline(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
              <div className="hire-modal-footer">
                <button type="button" className="hire-btn-cancel" onClick={() => setShowHireModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="hire-btn-submit">
                  Send Hire Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default Musicians

