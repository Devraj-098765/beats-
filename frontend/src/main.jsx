import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Login from './Login.jsx'
import Signup from './Signup.jsx'
import Collections from './Collections.jsx'
import Tracks from './Tracks.jsx'
import SoundKits from './SoundKits.jsx'
import Musicians from './Musicians.jsx'
import CheckEmail from './CheckEmail.jsx'
import VerifyEmail from './VerifyEmail.jsx'
import SetPassword from './SetPassword.jsx'
import ForgotPassword from './ForgotPassword.jsx'
import ResetPassword from './ResetPassword.jsx'
import Profile from './Profile.jsx'
import Settings from './Settings.jsx'
import Purchases from './Purchases.jsx'
import Checkout from './Checkout.jsx'
import MyOrder from './MyOrder.jsx'
import Favorites from './Favorites.jsx'
import SellerLogin from './sellers/Login.jsx'
import SellerSignup from './sellers/Signup.jsx'
import SellerDashboard from './sellers/Dashboard.jsx'
import SellerCheckEmail from './sellers/CheckEmail.jsx'
import SellerVerifyEmail from './sellers/VerifyEmail.jsx'
import SellerProfile from './sellers/Profile.jsx'
import { sellerAuth } from './sellers/auth.js'

function Placeholder({ title }) {
  return (
    <div style={{ minHeight: '100vh', background:'#0c0c0d', color:'#eaeaf0' }}>
      <App />
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'2rem 1rem' }}>
        <h1>{title}</h1>
        <p>This page is coming soon.</p>
      </div>
    </div>
  )
}
import { useEffect, useState } from 'react'

function Router() {
  const [hash, setHash] = useState(window.location.hash)

  useEffect(() => {
    function onHashChange() {
      setHash(window.location.hash)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  if (hash.startsWith('#/login')) return <Login />
  if (hash.startsWith('#/signup')) return <Signup />
  if (hash.startsWith('#/check-email')) return <CheckEmail />
  if (hash.startsWith('#/verify-email')) return <VerifyEmail />
  if (hash.startsWith('#/set-password')) return <SetPassword />
  if (hash.startsWith('#/forgot-password')) return <ForgotPassword />
  if (hash.startsWith('#/reset-password')) return <ResetPassword />
  if (hash.startsWith('#/profile')) return <Profile />
  if (hash.startsWith('#/settings')) return <Settings />
  if (hash.startsWith('#/purchases')) return <Purchases />
  if (hash.startsWith('#/checkout')) return <Checkout />
  if (hash.startsWith('#/collections')) return <Collections />
  if (hash.startsWith('#/tracks')) return <Tracks />
  if (hash.startsWith('#/soundkits')) return <SoundKits />
  if (hash.startsWith('#/musicians')) return <Musicians />
  if (hash.startsWith('#/aimodels')) return <Placeholder title="AI Models" />
  if (hash.startsWith('#/my-order')) return <MyOrder />
  if (hash.startsWith('#/payment-history')) return <Placeholder title="Payment History" />
  if (hash.startsWith('#/favorites')) return <Favorites />
  
  // Seller routes
  if (hash.startsWith('#/sellers/login')) return <SellerLogin />
  if (hash.startsWith('#/sellers/signup')) return <SellerSignup />
  if (hash.startsWith('#/sellers/check-email')) return <SellerCheckEmail />
  if (hash.startsWith('#/sellers/verify-email')) return <SellerVerifyEmail />
  
  // Protected seller routes - check authentication
  if (hash.startsWith('#/sellers/dashboard')) {
    // Quick check - component will handle full verification
    if (!sellerAuth.isAuthenticated()) {
      sellerAuth.clearSeller()
      window.location.hash = '/sellers/login'
      return null
    }
    // Component will verify with backend and redirect if needed
    return <SellerDashboard />
  }
  if (hash.startsWith('#/sellers/profile')) {
    // Quick check - component will handle full verification
    if (!sellerAuth.isAuthenticated()) {
      sellerAuth.clearSeller()
      window.location.hash = '/sellers/login'
      return null
    }
    // Component will verify with backend and redirect if needed
    return <SellerProfile />
  }
  
  return <App />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router />
  </StrictMode>,
)
