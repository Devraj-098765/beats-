import { useEffect, useState } from 'react'
import AuthLayout from '../AuthLayout.jsx'
import Notification from '../Notification.jsx'
import { sellerAuth } from './auth.js'
import { API_BASE } from '../config.js'
import './VerifyEmail.css'

function SellerVerifyEmail() {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [showNotification, setShowNotification] = useState(false)
  const [verifying, setVerifying] = useState(true)

  useEffect(() => {
    // Get token from URL hash query params
    const hash = window.location.hash
    const urlParams = new URLSearchParams(hash.split('?')[1])
    const token = urlParams.get('token')

    if (token) {
      verifyEmail(token)
    } else {
      setError('Verification token is missing')
      setVerifying(false)
    }
  }, [])

  const verifyEmail = async (token) => {
    try {
      setVerifying(true)
      const res = await fetch(`${API_BASE}/api/sellers/verify-email?token=${token}`, {
        method: 'GET',
        credentials: 'include',
        mode: 'cors'
      })

      if (res.ok) {
        const data = await res.json()
        
        // Save seller data to localStorage (auto-login)
        if (data.seller) {
          sellerAuth.setSeller(data.seller)
          console.log('Seller logged in after verification:', data.seller.email, 'Verified:', data.seller.emailVerified)
        }
        
        const message = data.message || 'Email verified successfully! Redirecting to dashboard...'
        setMessage(message)
        setShowNotification(true)
        
        // Redirect to dashboard after 1.5 seconds
        setTimeout(() => {
          window.location.hash = '/sellers/dashboard'
        }, 1500)
      } else {
        try {
          const contentType = res.headers.get('content-type')
          const isJson = contentType && contentType.includes('application/json')
          
          if (isJson) {
            const errorData = await res.json()
            const errorMsg = errorData.error || 'Verification failed'
            setError(errorMsg)
            
            // If it says the link was already used, offer to login
            if (errorData.canLogin || errorMsg.includes('already been used') || errorMsg.includes('already verified')) {
              setError(errorMsg + ' You can try logging in directly.')
            }
          } else {
            const errorText = await res.text()
            setError(errorText || 'Verification failed')
          }
        } catch (parseErr) {
          const errorText = await res.text()
          setError(errorText || 'Verification failed')
        }
        setVerifying(false)
      }
    } catch (err) {
      console.error('Verification error:', err)
      setError('Network error. Please try again.')
      setVerifying(false)
    }
  }

  return (
    <>
      {showNotification && (
        <Notification
          message={message}
          onClose={() => setShowNotification(false)}
        />
      )}
      <AuthLayout title="Verify Email" subtitle="Verifying your seller account">
        {verifying && !message && !error && (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: '#eaeaf0' }}>
            <div style={{ 
              display: 'inline-block',
              width: '40px',
              height: '40px',
              border: '4px solid #2a2a2b',
              borderTopColor: '#6366f1',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginBottom: '1rem'
            }}></div>
            <p>Verifying your email...</p>
          </div>
        )}
        {error && (
          <div className="auth-error">
            {error}
            {(error.includes('already been used') || error.includes('already verified') || error.includes('can login')) && (
              <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#1a1a1b', border: '1px solid #2a2a2b', borderRadius: '8px' }}>
                <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', color: '#d4d4d8' }}>
                  Your email is already verified! You can login directly.
                </p>
                <a 
                  href="#/sellers/login"
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    padding: '0.75rem',
                    background: '#6366f1',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    transition: 'opacity 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.opacity = '0.9'}
                  onMouseOut={(e) => e.target.style.opacity = '1'}
                >
                  Go to Login
                </a>
              </div>
            )}
          </div>
        )}
        {message && (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: '#10b981' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ margin: '0 auto 1rem' }}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 8 10.01"/>
            </svg>
            <p style={{ fontSize: '1.1rem', fontWeight: '600' }}>{message}</p>
          </div>
        )}
        {!verifying && !message && (
          <div className="auth-switch">
            <a href="#/sellers/login">Go to Login</a>
          </div>
        )}
      </AuthLayout>
    </>
  )
}

export default SellerVerifyEmail

