import { useEffect, useState } from 'react'
import './Profile.css'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'
import { auth } from './auth.js'
import Notification from './Notification.jsx'

function Profile() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showNotification, setShowNotification] = useState(false)
  const [notificationMessage, setNotificationMessage] = useState('')

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const res = await fetch('http://localhost:3000/api/users/profile', {
        method: 'GET',
        credentials: 'include',
        mode: 'cors'
      })

      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
        // Update auth state with latest user info
        auth.setUser(data.user)
      } else {
        if (res.status === 401) {
          window.location.hash = '/login'
        } else {
          const contentType = res.headers.get('content-type')
          const isJson = contentType && contentType.includes('application/json')
          
          if (isJson) {
            const errorData = await res.json()
            setError(errorData.error || 'Failed to load profile')
          } else {
            const errorText = await res.text()
            setError(errorText || `Failed to load profile (status ${res.status})`)
          }
        }
      }
    } catch (err) {
      console.error('Profile fetch error:', err)
      setError(err.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="profile">
        <NavBar />
        <main className="profile-main">
          <div className="profile-container">
            <div className="profile-loading">Loading...</div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (error && !user) {
    return (
      <div className="profile">
        <NavBar />
        <main className="profile-main">
          <div className="profile-container">
            <div className="profile-error">{error}</div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  // Calculate days since member
  const getMemberDays = () => {
    if (!user?.createdAt) return 0
    const created = new Date(user.createdAt)
    const now = new Date()
    const diffTime = Math.abs(now - created)
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  return (
    <>
      {showNotification && (
        <Notification
          message={notificationMessage}
          onClose={() => setShowNotification(false)}
        />
      )}
      <div className="profile">
        <NavBar />
        <main className="profile-main">
          <div className="profile-container">
            <h1>My Profile</h1>
            
            {/* Main Profile Card */}
            <div className="profile-card">
              <div className="profile-header">
                <div className="profile-avatar">
                  <span>{user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}</span>
                </div>
                <div className="profile-info">
                  <div className="profile-name-row">
                    <h2>{user?.name || 'No name'}</h2>
                    {user?.isAdmin && (
                      <span className="profile-badge admin-badge">Admin</span>
                    )}
                  </div>
                  <p className="profile-email">{user?.email}</p>
                  <div className="profile-badges">
                    {user?.emailVerified ? (
                      <span className="profile-badge verified">✓ Email Verified</span>
                    ) : (
                      <span className="profile-badge unverified">✗ Email Unverified</span>
                    )}
                    <span className="profile-badge provider">{user?.provider === 'google' ? 'Google Account' : 'Email Account'}</span>
                  </div>
                </div>
              </div>

              <div className="profile-actions">
                <a href="#/settings" className="profile-btn primary">
                  ⚙️ Settings
                </a>
                <a href="#/purchases" className="profile-btn secondary">
                  🛒 My Purchases
                </a>
              </div>
            </div>

            {/* Stats Section */}
            <div className="profile-stats">
              <div className="profile-stat-card">
                <div className="profile-stat-value">0</div>
                <div className="profile-stat-label">Tracks</div>
                <div className="profile-stat-hint">Uploaded</div>
              </div>
              <div className="profile-stat-card">
                <div className="profile-stat-value">0</div>
                <div className="profile-stat-label">Purchases</div>
                <div className="profile-stat-hint">Made</div>
              </div>
              <div className="profile-stat-card">
                <div className="profile-stat-value">{getMemberDays()}</div>
                <div className="profile-stat-label">Days</div>
                <div className="profile-stat-hint">Member</div>
              </div>
              <div className="profile-stat-card">
                <div className="profile-stat-value">0</div>
                <div className="profile-stat-label">Followers</div>
                <div className="profile-stat-hint">On Platform</div>
              </div>
            </div>

            {/* Account Details */}
            <div className="profile-card">
              <h3 className="profile-section-title">Account Information</h3>
              <div className="profile-details">
                <div className="profile-detail-item">
                  <span className="profile-label">Account Type</span>
                  <span className="profile-value">{user?.provider === 'google' ? 'Google' : 'Email'}</span>
                </div>
                <div className="profile-detail-item">
                  <span className="profile-label">Member Since</span>
                  <span className="profile-value">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    }) : 'N/A'}
                  </span>
                </div>
                <div className="profile-detail-item">
                  <span className="profile-label">Account Status</span>
                  <span className="profile-value">
                    {user?.emailVerified ? (
                      <span className="status-active">Active</span>
                    ) : (
                      <span className="status-inactive">Pending Verification</span>
                    )}
                  </span>
                </div>
                {user?.isAdmin && (
                  <div className="profile-detail-item">
                    <span className="profile-label">User Role</span>
                    <span className="profile-value admin">Administrator</span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="profile-card">
              <h3 className="profile-section-title">Quick Actions</h3>
              <div className="profile-quick-actions">
                <a href="#/tracks" className="profile-action-item">
                  <span className="profile-action-icon">🎵</span>
                  <div>
                    <div className="profile-action-title">Browse Tracks</div>
                    <div className="profile-action-desc">Discover new beats</div>
                  </div>
                </a>
                <a href="#/collections" className="profile-action-item">
                  <span className="profile-action-icon">📀</span>
                  <div>
                    <div className="profile-action-title">Collections</div>
                    <div className="profile-action-desc">Explore collections</div>
                  </div>
                </a>
                <a href="#/soundkits" className="profile-action-item">
                  <span className="profile-action-icon">🎹</span>
                  <div>
                    <div className="profile-action-title">Sound Kits</div>
                    <div className="profile-action-desc">Browse sound kits</div>
                  </div>
                </a>
                <a href="#/musicians" className="profile-action-item">
                  <span className="profile-action-icon">👤</span>
                  <div>
                    <div className="profile-action-title">Find Musicians</div>
                    <div className="profile-action-desc">Hire creators</div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  )
}

export default Profile

