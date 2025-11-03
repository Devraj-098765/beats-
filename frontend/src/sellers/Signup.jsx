import { useState } from 'react'
import AuthLayout from '../AuthLayout.jsx'
import Notification from '../Notification.jsx'
import { API_BASE } from '../config.js'

function SellerSignup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [showNotification, setShowNotification] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    try {
      const res = await fetch(`${API_BASE}/api/sellers/signup`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ name, email, password })
      })

      if (res.ok) {
        const data = await res.json()
        setShowNotification(true)
        setTimeout(() => {
          window.location.hash = '#/sellers/check-email'
        }, 2000)
      } else {
        try {
          const contentType = res.headers.get('content-type')
          const isJson = contentType && contentType.includes('application/json')
          
          if (isJson) {
            const errorData = await res.json()
            setError(errorData.error || errorData.message || 'Signup failed')
          } else {
            const errorText = await res.text()
            setError(errorText || `Signup failed with status ${res.status}`)
          }
        } catch (parseErr) {
          console.error('Error parsing error response:', parseErr)
          setError(`Signup failed with status ${res.status}`)
        }
      }
    } catch (err) {
      console.error('Network error:', err)
      setError(err.message || 'Network error. Please check your connection and try again.')
    }
  }

  return (
    <>
      {showNotification && (
        <Notification
          message="Account created! Please check your email to verify."
          onClose={() => setShowNotification(false)}
        />
      )}
      <AuthLayout title="Create Seller Account" subtitle="Join as a seller to upload and sell your tracks">
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}
          <div className="auth-field">
            <label className="auth-label">Name</label>
            <input
              className="auth-input"
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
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
          <div className="auth-field">
            <label className="auth-label">Confirm Password</label>
            <input
              className="auth-input"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button className="auth-btn" type="submit">Create Account</button>
        </form>
        <div className="auth-switch">Already have an account? <a href="#/sellers/login">Sign in</a></div>
      </AuthLayout>
    </>
  )
}

export default SellerSignup

