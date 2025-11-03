import { useEffect, useState } from 'react'
import './Settings.css'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'
import { auth } from './auth.js'
import Notification from './Notification.jsx'

function Settings() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showNotification, setShowNotification] = useState(false)
  const [notificationMessage, setNotificationMessage] = useState('')

  // Name form
  const [name, setName] = useState('')
  const [updatingName, setUpdatingName] = useState(false)

  // Password form
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [updatingPassword, setUpdatingPassword] = useState(false)

  // Notification preferences
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [purchaseNotifications, setPurchaseNotifications] = useState(true)
  const [marketingEmails, setMarketingEmails] = useState(false)

  // Privacy settings
  const [profileVisibility, setProfileVisibility] = useState('public')
  const [showEmail, setShowEmail] = useState(false)
  const [allowMessages, setAllowMessages] = useState(true)

  // Account deletion
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deletingAccount, setDeletingAccount] = useState(false)
  const [deletionScheduled, setDeletionScheduled] = useState(false)
  const [deletionDate, setDeletionDate] = useState(null)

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
        setName(data.user.name || '')
        auth.setUser(data.user)
        // Check if deletion is scheduled
        if (data.user.deletionScheduled && data.user.deletionDate) {
          setDeletionScheduled(true)
          setDeletionDate(new Date(data.user.deletionDate))
        }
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
      console.error('Settings fetch error:', err)
      setError(err.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateName = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Name cannot be empty')
      return
    }

    try {
      setUpdatingName(true)
      setError('')
      const res = await fetch('http://localhost:3000/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ name: name.trim() })
      })

      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
        auth.setUser(data.user)
        setNotificationMessage('Name updated successfully')
        setShowNotification(true)
      } else {
        const contentType = res.headers.get('content-type')
        const isJson = contentType && contentType.includes('application/json')
        
        if (isJson) {
          const errorData = await res.json()
          setError(errorData.error || 'Failed to update name')
        } else {
          const errorText = await res.text()
          setError(errorText || `Failed to update name (status ${res.status})`)
        }
      }
    } catch (err) {
      console.error('Update name error:', err)
      setError(err.message || 'Failed to update name')
    } finally {
      setUpdatingName(false)
    }
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    if (!currentPassword || !newPassword) {
      setError('Please fill in all password fields')
      return
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match')
      return
    }

    try {
      setUpdatingPassword(true)
      setError('')
      const res = await fetch('http://localhost:3000/api/users/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ currentPassword, newPassword })
      })

      if (res.ok) {
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setNotificationMessage('Password updated successfully')
        setShowNotification(true)
      } else {
        const contentType = res.headers.get('content-type')
        const isJson = contentType && contentType.includes('application/json')
        
        if (isJson) {
          const errorData = await res.json()
          setError(errorData.error || 'Failed to update password')
        } else {
          const errorText = await res.text()
          setError(errorText || `Failed to update password (status ${res.status})`)
        }
      }
    } catch (err) {
      console.error('Update password error:', err)
      setError(err.message || 'Failed to update password')
    } finally {
      setUpdatingPassword(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true)
      return
    }

    try {
      setDeletingAccount(true)
      setError('')
      const res = await fetch('http://localhost:3000/api/users/account', {
        method: 'DELETE',
        credentials: 'include',
        mode: 'cors'
      })

      if (res.ok) {
        const data = await res.json()
        setDeletionScheduled(true)
        setDeletionDate(new Date(data.deletionDate))
        setShowDeleteConfirm(false)
        setNotificationMessage('Account deletion scheduled. Log in within 7 days to cancel.')
        setShowNotification(true)
      } else {
        const contentType = res.headers.get('content-type')
        const isJson = contentType && contentType.includes('application/json')
        
        if (isJson) {
          const errorData = await res.json()
          setError(errorData.error || 'Failed to schedule account deletion')
        } else {
          const errorText = await res.text()
          setError(errorText || `Failed to schedule deletion (status ${res.status})`)
        }
      }
    } catch (err) {
      console.error('Delete account error:', err)
      setError(err.message || 'Failed to schedule account deletion')
    } finally {
      setDeletingAccount(false)
    }
  }

  const handleCancelDeletion = async () => {
    try {
      setError('')
      const res = await fetch('http://localhost:3000/api/users/account/cancel-deletion', {
        method: 'POST',
        credentials: 'include',
        mode: 'cors'
      })

      if (res.ok) {
        setDeletionScheduled(false)
        setDeletionDate(null)
        setNotificationMessage('Account deletion cancelled successfully')
        setShowNotification(true)
      } else {
        const contentType = res.headers.get('content-type')
        const isJson = contentType && contentType.includes('application/json')
        
        if (isJson) {
          const errorData = await res.json()
          setError(errorData.error || 'Failed to cancel deletion')
        } else {
          const errorText = await res.text()
          setError(errorText || `Failed to cancel deletion (status ${res.status})`)
        }
      }
    } catch (err) {
      console.error('Cancel deletion error:', err)
      setError(err.message || 'Failed to cancel deletion')
    }
  }

  const getDaysUntilDeletion = () => {
    if (!deletionDate) return 0
    const now = new Date()
    const diff = deletionDate - now
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }

  if (loading) {
    return (
      <div className="settings">
        <NavBar />
        <main className="settings-main">
          <div className="settings-container">
            <div className="settings-loading">Loading...</div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <>
      {showNotification && (
        <Notification
          message={notificationMessage}
          onClose={() => setShowNotification(false)}
        />
      )}
      <div className="settings">
        <NavBar />
        <main className="settings-main">
          <div className="settings-container">
            <h1>Settings</h1>

            {error && (
              <div className="settings-error">{error}</div>
            )}

            {/* Name Update Section */}
            <div className="settings-section">
              <h2>Update Name</h2>
              <form className="settings-form" onSubmit={handleUpdateName}>
                <div className="settings-field">
                  <label className="settings-label">Name</label>
                  <input
                    className="settings-input"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    required
                  />
                </div>
                <button
                  className="settings-btn"
                  type="submit"
                  disabled={updatingName || !name.trim()}
                >
                  {updatingName ? 'Updating...' : 'Update Name'}
                </button>
              </form>
            </div>

            {/* Password Update Section */}
            {user?.provider === 'local' ? (
              <div className="settings-section">
                <h2>Change Password</h2>
                <form className="settings-form" onSubmit={handleUpdatePassword}>
                  <div className="settings-field">
                    <label className="settings-label">Current Password</label>
                    <input
                      className="settings-input"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      required
                    />
                  </div>
                  <div className="settings-field">
                    <label className="settings-label">New Password</label>
                    <input
                      className="settings-input"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password (min 6 characters)"
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="settings-field">
                    <label className="settings-label">Confirm New Password</label>
                    <input
                      className="settings-input"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      required
                      minLength={6}
                    />
                  </div>
                  <button
                    className="settings-btn"
                    type="submit"
                    disabled={updatingPassword || !currentPassword || !newPassword || !confirmPassword}
                  >
                    {updatingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="settings-info">
                <p>You signed up with Google. To change your password, please use your Google account settings.</p>
              </div>
            )}

            {/* Notification Preferences */}
            <div className="settings-section">
              <h2>Notification Preferences</h2>
              <div className="settings-toggle-group">
                <div className="settings-toggle-item">
                  <div className="settings-toggle-info">
                    <label className="settings-toggle-label">Email Notifications</label>
                    <span className="settings-toggle-desc">Receive emails about account activity</span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={emailNotifications}
                      onChange={(e) => setEmailNotifications(e.target.checked)}
                    />
                    <span className="settings-slider"></span>
                  </label>
                </div>
                <div className="settings-toggle-item">
                  <div className="settings-toggle-info">
                    <label className="settings-toggle-label">Purchase Notifications</label>
                    <span className="settings-toggle-desc">Get notified when purchases are made</span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={purchaseNotifications}
                      onChange={(e) => setPurchaseNotifications(e.target.checked)}
                    />
                    <span className="settings-slider"></span>
                  </label>
                </div>
                <div className="settings-toggle-item">
                  <div className="settings-toggle-info">
                    <label className="settings-toggle-label">Marketing Emails</label>
                    <span className="settings-toggle-desc">Receive promotional emails and updates</span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={marketingEmails}
                      onChange={(e) => setMarketingEmails(e.target.checked)}
                    />
                    <span className="settings-slider"></span>
                  </label>
                </div>
              </div>
            </div>

            {/* Privacy Settings */}
            <div className="settings-section">
              <h2>Privacy Settings</h2>
              <div className="settings-form">
                <div className="settings-field">
                  <label className="settings-label">Profile Visibility</label>
                  <select
                    className="settings-input"
                    value={profileVisibility}
                    onChange={(e) => setProfileVisibility(e.target.value)}
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                    <option value="friends">Followers Only</option>
                  </select>
                  <span className="settings-hint">Control who can see your profile</span>
                </div>
                <div className="settings-toggle-item">
                  <div className="settings-toggle-info">
                    <label className="settings-toggle-label">Show Email</label>
                    <span className="settings-toggle-desc">Display your email on your public profile</span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={showEmail}
                      onChange={(e) => setShowEmail(e.target.checked)}
                    />
                    <span className="settings-slider"></span>
                  </label>
                </div>
                <div className="settings-toggle-item">
                  <div className="settings-toggle-info">
                    <label className="settings-toggle-label">Allow Messages</label>
                    <span className="settings-toggle-desc">Let other users send you messages</span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={allowMessages}
                      onChange={(e) => setAllowMessages(e.target.checked)}
                    />
                    <span className="settings-slider"></span>
                  </label>
                </div>
              </div>
            </div>

            {/* Connected Accounts */}
            <div className="settings-section">
              <h2>Connected Accounts</h2>
              <div className="settings-account-item">
                <div className="settings-account-info">
                  <div className="settings-account-icon">📧</div>
                  <div>
                    <div className="settings-account-name">Email Account</div>
                    <div className="settings-account-email">{user?.email}</div>
                  </div>
                </div>
                <span className="settings-account-status connected">Connected</span>
              </div>
              {user?.provider === 'google' && (
                <div className="settings-account-item">
                  <div className="settings-account-info">
                    <div className="settings-account-icon">🔵</div>
                    <div>
                      <div className="settings-account-name">Google</div>
                      <div className="settings-account-email">Connected via Google</div>
                    </div>
                  </div>
                  <span className="settings-account-status connected">Connected</span>
                </div>
              )}
            </div>

            {/* Account Security */}
            <div className="settings-section">
              <h2>Account Security</h2>
              <div className="settings-security-list">
                <div className="settings-security-item">
                  <div className="settings-security-info">
                    <span className="settings-security-icon">✓</span>
                    <div>
                      <div className="settings-security-title">Email Verification</div>
                      <div className="settings-security-desc">
                        {user?.emailVerified ? 'Your email is verified' : 'Please verify your email address'}
                      </div>
                    </div>
                  </div>
                  {!user?.emailVerified && (
                    <button className="settings-btn-small">Verify</button>
                  )}
                </div>
                <div className="settings-security-item">
                  <div className="settings-security-info">
                    <span className="settings-security-icon">🔒</span>
                    <div>
                      <div className="settings-security-title">Password</div>
                      <div className="settings-security-desc">
                        {user?.provider === 'local' ? 'Last updated: Never' : 'Managed by Google'}
                      </div>
                    </div>
                  </div>
                  {user?.provider === 'local' && (
                    <button 
                      className="settings-btn-small"
                      onClick={() => {
                        const passwordSection = document.querySelector('.settings-section:nth-of-type(2)')
                        passwordSection?.scrollIntoView({ behavior: 'smooth' })
                      }}
                    >
                      Change
                    </button>
                  )}
                </div>
                <div className="settings-security-item">
                  <div className="settings-security-info">
                    <span className="settings-security-icon">📱</span>
                    <div>
                      <div className="settings-security-title">Active Sessions</div>
                      <div className="settings-security-desc">You are currently logged in</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="settings-section settings-danger">
              <h2>Danger Zone</h2>
              
              {deletionScheduled ? (
                <div className="settings-deletion-scheduled">
                  <div className="settings-deletion-warning">
                    <span className="settings-deletion-icon">⚠️</span>
                    <div>
                      <div className="settings-deletion-title">Account Deletion Scheduled</div>
                      <div className="settings-deletion-desc">
                        Your account is scheduled for deletion in {getDaysUntilDeletion()} day(s). 
                        Logging in will cancel the deletion.
                      </div>
                      {deletionDate && (
                        <div className="settings-deletion-date">
                          Scheduled for: {new Date(deletionDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                  <button 
                    className="settings-btn-secondary"
                    onClick={handleCancelDeletion}
                  >
                    Cancel Deletion
                  </button>
                </div>
              ) : (
                <div className="settings-danger-list">
                  <div className="settings-danger-item">
                    <div>
                      <div className="settings-danger-title">Delete Account</div>
                      <div className="settings-danger-desc">
                        Schedule your account for deletion. If you log in within 7 days, the deletion will be cancelled.
                      </div>
                      {showDeleteConfirm && (
                        <div className="settings-delete-confirm">
                          <p>Are you sure you want to delete your account? Your account will be deleted in 7 days if you don't log in.</p>
                        </div>
                      )}
                    </div>
                    <button 
                      className="settings-btn-danger"
                      onClick={handleDeleteAccount}
                      disabled={deletingAccount}
                    >
                      {deletingAccount ? 'Scheduling...' : showDeleteConfirm ? 'Confirm Deletion' : 'Schedule Deletion'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  )
}

export default Settings

