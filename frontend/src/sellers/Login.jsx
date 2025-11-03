import { useState } from 'react'
import AuthLayout from '../AuthLayout.jsx'
import { sellerAuth } from './auth.js'
import { API_BASE } from '../config.js'
import Notification from '../Notification.jsx'

function SellerLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showNotification, setShowNotification] = useState(false)
  const [resendingEmail, setResendingEmail] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResendSuccess(false)

    try {
      const res = await fetch(`${API_BASE}/api/sellers/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ email, password })
      })

      if (res.ok) {
        const data = await res.json()
        
        if (data && data.seller) {
          // Double check email is verified - if not, this shouldn't happen but check anyway
          if (data.seller.emailVerified === false) {
            setError('Email not verified. Please verify your email first.')
            return
          }
          
          sellerAuth.setSeller(data.seller)
          setShowNotification(true)
          
          setTimeout(() => {
            window.location.hash = '/sellers/dashboard'
          }, 1000)
        } else {
          setError('Invalid response format from server')
        }
      } else {
        try {
          const contentType = res.headers.get('content-type')
          const isJson = contentType && contentType.includes('application/json')
          
          if (isJson) {
            const errorData = await res.json()
            const errorMsg = errorData.error || errorData.message || 'Login failed'
            setError(errorMsg)
          } else {
            const errorText = await res.text()
            setError(errorText || `Login failed with status ${res.status}`)
          }
        } catch (parseErr) {
          console.error('Error parsing error response:', parseErr)
          setError(`Login failed with status ${res.status}`)
        }
      }
    } catch (err) {
      console.error('Network error:', err)
      setError(err.message || 'Network error. Please check your connection and try again.')
    }
  }

  const handleResendVerification = async () => {
    if (!email) {
      setError('Please enter your email address first')
      return
    }

    try {
      setResendingEmail(true)
      setError('')
      setResendSuccess(false)

      const res = await fetch(`${API_BASE}/api/sellers/resend-verification`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ email })
      })

      if (res.ok) {
        const data = await res.json()
        setResendSuccess(true)
        setShowNotification(true)
        setError('')
        setTimeout(() => {
          setResendSuccess(false)
        }, 5000)
      } else {
        const errorData = await res.json()
        setError(errorData.error || 'Failed to resend verification email')
      }
    } catch (err) {
      console.error('Network error:', err)
      setError('Network error. Please check your connection and try again.')
    } finally {
      setResendingEmail(false)
    }
  }

  return (
    <>
      {showNotification && (
        <Notification
          message="You are logged in successfully"
          onClose={() => setShowNotification(false)}
        />
      )}
      <AuthLayout title="Seller Login" subtitle="Sign in to your seller account">
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div className="auth-error">
              {error}
              {(error.includes('Email not verified') || error === 'Email not verified. Please verify your email first.') && email && (
                <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#1a1a1b', border: '1px solid #2a2a2b', borderRadius: '8px' }}>
                  <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', color: '#9ca3af' }}>
                    ⚠️ Make sure you've clicked the verification link in your email first.
                  </p>
                  <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', color: '#d4d4d8' }}>
                    Didn't receive the verification email?
                  </p>
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resendingEmail || !email}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      background: resendingEmail ? '#2a2a2b' : '#6366f1',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '0.9rem',
                      fontWeight: '600',
                      cursor: resendingEmail || !email ? 'not-allowed' : 'pointer',
                      opacity: resendingEmail || !email ? 0.6 : 1,
                      transition: 'all 0.2s'
                    }}
                  >
                    {resendingEmail ? 'Sending...' : 'Resend Verification Email'}
                  </button>
                </div>
              )}
            </div>
          )}
          {resendSuccess && (
            <div style={{
              padding: '0.75rem',
              background: '#10b981',
              color: 'white',
              borderRadius: '8px',
              fontSize: '0.9rem',
              marginBottom: '1rem'
            }}>
              Verification email sent! Please check your inbox.
            </div>
          )}
          <div className="auth-field">
            <label className="auth-label">Email</label>
            <input
              className="auth-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="auth-field">
            <label className="auth-label">Password</label>
            <input
              className="auth-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="auth-btn" type="submit">Sign in</button>
        </form>
        <div className="auth-switch">No seller account? <a href="#/sellers/signup">Create one</a></div>
      </AuthLayout>
    </>
  )
}

export default SellerLogin

