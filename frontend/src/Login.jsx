import { useState, useEffect, useRef } from 'react'
import AuthLayout from './AuthLayout.jsx'
import { auth } from './auth.js'
import Notification from './Notification.jsx'
import { decodeGoogleCredential } from './googleAuth.js'
import { API_BASE } from './config.js'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showNotification, setShowNotification] = useState(false)
  const googleButtonRef = useRef(null)

  useEffect(() => {
    // Wait for Google API to load
    const initGoogleAuth = () => {
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
      
      // Validate client_id before initializing
      if (!clientId || clientId === '' || clientId === 'YOUR_GOOGLE_CLIENT_ID') {
        console.error('Google OAuth Client ID is not configured. Please set VITE_GOOGLE_CLIENT_ID in your .env file.')
        if (googleButtonRef.current) {
          googleButtonRef.current.innerHTML = '<div style="padding: 10px; color: #d32f2f; text-align: center;">Google Sign-In is not configured. Please set VITE_GOOGLE_CLIENT_ID in your .env file.</div>'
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
              text: 'signin_with',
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
    setError('')
    
    try {
      // Decode the credential to get user info
      const credential = decodeGoogleCredential(response.credential)
      if (!credential) {
        setError('Failed to decode Google credential')
        return
      }

      const { email, name, picture } = credential

      // Send to backend for authentication
      const res = await fetch(`${API_BASE}/api/users/google-login`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
        },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ 
          email, 
          name: name || email.split("@")[0],
          googleId: credential.sub,
          picture
        })
      })

      if (res.ok) {
        const data = await res.json()
        if (data.user) {
          auth.setUser(data.user)
          setShowNotification(true)
          setTimeout(() => {
            window.location.hash = '/'
          }, 1000)
        } else {
          // User needs to verify email
          window.location.hash = "#/check-email"
        }
      } else {
        const errorText = await res.text()
        if (errorText.includes("already exists") || errorText.includes("registered")) {
          setError("This email is already registered. Please use your password to sign in.")
        } else {
          setError(errorText || "Google sign-in failed")
        }
      }
    } catch (err) {
      console.error('Google login error:', err)
      setError(err.message || 'Google sign-in failed. Please try again.')
    }
  }

  const handleGoogleLogin = () => {
    // Trigger Google sign-in prompt
    if (typeof window !== 'undefined' && window.google) {
      window.google.accounts.id.prompt()
    } else {
      setError('Google sign-in is not available. Please refresh the page.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const res = await fetch(`${API_BASE}/api/users/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify({ email, password })
      })

      if (res.ok) {
        // Clone response before reading to avoid "body already consumed" error
        const clonedRes = res.clone()
        try {
          // Try to parse as JSON first (backend should send JSON)
          const data = await res.json()
          
          // Check if data has User property
          if (data && data.User) {
            // Store user info
            auth.setUser(data.User)
            setShowNotification(true)
            
            // Redirect to home after a short delay
            setTimeout(() => {
              window.location.hash = '/'
            }, 1000)
          } else {
            console.error('Unexpected response format:', data)
            setError('Invalid response format from server')
          }
        } catch (parseErr) {
          console.error('Error parsing JSON response:', parseErr)
          // Try to get text response if JSON parsing fails
          try {
            const text = await clonedRes.text()
            console.error('Response text:', text)
            setError('Server returned invalid response format')
          } catch (textErr) {
            console.error('Error parsing text response:', textErr)
            setError('Error parsing server response')
          }
        }
      } else {
        // Handle error responses
        try {
          const contentType = res.headers.get('content-type')
          const isJson = contentType && contentType.includes('application/json')
          
          if (isJson) {
            const errorData = await res.json()
            setError(errorData.error || errorData.message || 'Login failed')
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

  return (
    <>
      {showNotification && (
        <Notification
          message="You are logged in successfully"
          onClose={() => setShowNotification(false)}
        />
      )}
      <AuthLayout title="Welcome back" subtitle="Sign in to continue">
        <div className="auth-social">
          <div ref={googleButtonRef} style={{ width: '100%' }}></div>
        </div>
        <div className="auth-divider"><span>or</span></div>
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div className="auth-error">
              {error}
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
          <div className="auth-row">
            <a href="#/forgot-password">Forgot password?</a>
          </div>
          <button className="auth-btn" type="submit">Sign in</button>
        </form>
        <div className="auth-switch">No account? <a href="#/signup">Create one</a></div>
      </AuthLayout>
    </>
  )
}

export default Login


