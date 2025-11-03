import { useState, useEffect, useRef } from 'react'
import AuthLayout from './AuthLayout.jsx'
import { decodeGoogleCredential } from './googleAuth.js'
import { API_BASE } from './config.js'

function Signup() {
  const googleButtonRef = useRef(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    // Wait for Google API to load
    const initGoogleAuth = () => {
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
      
      // Validate client_id before initializing
      if (!clientId || clientId === '' || clientId === 'YOUR_GOOGLE_CLIENT_ID') {
        console.error('Google OAuth Client ID is not configured. Please set VITE_GOOGLE_CLIENT_ID in your .env file.')
        if (googleButtonRef.current) {
          googleButtonRef.current.innerHTML = '<div style="padding: 10px; color: #d32f2f; text-align: center;">Google Sign-Up is not configured. Please set VITE_GOOGLE_CLIENT_ID in your .env file.</div>'
        }
        return
      }

      if (typeof window !== 'undefined' && window.google && window.google.accounts) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleResponse,
          auto_select: false,
          cancel_on_tap_outside: true
        })

        // Render button
        if (googleButtonRef.current && window.google.accounts.id) {
          window.google.accounts.id.renderButton(
            googleButtonRef.current,
            {
              theme: 'outline',
              size: 'large',
              width: '100%',
              text: 'signup_with',
              locale: 'en'
            }
          )
        }
      }
    }

    // Check if Google API is already loaded
    if (typeof window !== 'undefined' && window.google) {
      initGoogleAuth()
    } else {
      // Wait for Google API to load
      const checkGoogle = setInterval(() => {
        if (typeof window !== 'undefined' && window.google) {
          clearInterval(checkGoogle)
          initGoogleAuth()
        }
      }, 100)

      // Cleanup after 10 seconds if Google doesn't load
      setTimeout(() => clearInterval(checkGoogle), 10000)
    }
  }, [])

  const handleGoogleResponse = async (response) => {
    try {
      // Decode the credential to get user info
      const credential = decodeGoogleCredential(response.credential)
      if (!credential) {
        console.error('Failed to decode Google credential')
        return
      }

      const { email, name } = credential

      // Send to backend
      const res = await fetch(`${API_BASE}/api/users/google-signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ 
          email, 
          name: name || email.split("@")[0],
          googleId: credential.sub
        })
      })

      if (res.ok) {
        const data = await res.json()
        console.log('Google signup response:', data)
        window.location.hash = "#/check-email"
      } else {
        const errorText = await res.text()
        console.error('Google signup failed:', errorText)
        alert('Signup failed: ' + errorText)
      }
    } catch (err) {
      console.error('Google signup error:', err)
      alert('Google signup failed. Please try again.')
    }
  }

  const handleEmailSignup = async (e) => {
    e.preventDefault()
    setError('')

    if (name.trim().length < 6) {
      setError('Name must be at least 6 characters long')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    try {
      setSubmitting(true)
      const res = await fetch(`${API_BASE}/api/users/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ name: name.trim(), email, password })
      })

      if (res.ok) {
        // Show check email screen
        window.location.hash = '#/check-email'
      } else {
        const contentType = res.headers.get('content-type')
        if (contentType && contentType.includes('application/json')) {
          const data = await res.json()
          setError(data.error || data.message || 'Signup failed')
        } else {
          const text = await res.text()
          setError(text || 'Signup failed')
        }
      }
    } catch (err) {
      setError(err.message || 'Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Join the marketplace for creators">
      <div className="auth-social">
        <div ref={googleButtonRef} style={{ width: '100%' }}></div>
      </div>
      <div className="auth-divider"><span>or</span></div>
      <form className="auth-form" onSubmit={handleEmailSignup}>
        {error && (
          <div className="auth-error">{error}</div>
        )}
        <div className="auth-field">
          <label className="auth-label">Name</label>
          <input 
            className="auth-input" 
            type="text" 
            placeholder="Jane Doe" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            required 
            minLength={6}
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
            minLength={6}
          />
        </div>
        <div className="auth-field">
          <label className="auth-label">Confirm password</label>
          <input 
            className="auth-input" 
            type="password" 
            placeholder="••••••••" 
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required 
            minLength={6}
          />
        </div>
        <button className="auth-btn" type="submit" disabled={submitting}>
          {submitting ? 'Creating...' : 'Create account'}
        </button>
      </form>
      <div className="auth-switch">Already have an account? <a href="#/login">Sign in</a></div>
    </AuthLayout>
  )
}

export default Signup


