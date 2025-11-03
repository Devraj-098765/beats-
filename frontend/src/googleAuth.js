// Google OAuth helper functions
export const initializeGoogleAuth = (onCredentialResponse) => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  
  if (!clientId || clientId === '' || clientId === 'YOUR_GOOGLE_CLIENT_ID') {
    console.error('Google OAuth Client ID is not configured. Please set VITE_GOOGLE_CLIENT_ID in your .env file.')
    return false
  }

  if (typeof window !== 'undefined' && window.google) {
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: onCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true
    })
    return true
  }
  return false
}

export const promptGoogleSignIn = () => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  
  if (!clientId || clientId === '' || clientId === 'YOUR_GOOGLE_CLIENT_ID') {
    console.error('Google OAuth Client ID is not configured. Please set VITE_GOOGLE_CLIENT_ID in your .env file.')
    return false
  }

  if (typeof window !== 'undefined' && window.google) {
    window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'email profile',
      callback: (response) => {
        if (response.access_token) {
          // Handle token response
          handleGoogleToken(response.access_token)
        }
      },
    }).requestAccessToken()
    return true
  } else {
    console.error('Google Identity Services not loaded')
    return false
  }
}

// Alternative: Use One Tap or Standard OAuth
export const renderGoogleButton = (elementId, onCredentialResponse) => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  
  if (!clientId || clientId === '' || clientId === 'YOUR_GOOGLE_CLIENT_ID') {
    console.error('Google OAuth Client ID is not configured. Please set VITE_GOOGLE_CLIENT_ID in your .env file.')
    const element = document.getElementById(elementId)
    if (element) {
      element.innerHTML = '<div style="padding: 10px; color: #d32f2f; text-align: center;">Google Sign-In is not configured.</div>'
    }
    return false
  }

  if (typeof window !== 'undefined' && window.google) {
    window.google.accounts.id.renderButton(
      document.getElementById(elementId),
      {
        theme: 'outline',
        size: 'large',
        width: '100%',
        text: 'signin_with',
        locale: 'en'
      }
    )
    
    // Set up callback
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: onCredentialResponse,
    })
    return true
  }
  return false
}

// Decode JWT credential
export const decodeGoogleCredential = (credential) => {
  try {
    const base64Url = credential.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error('Error decoding credential:', error)
    return null
  }
}

const handleGoogleToken = async (accessToken) => {
  // This will be handled in the components
  return accessToken
}

