import { useState, useEffect } from 'react'
import './Checkout.css'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'
import { cart } from './cart.js'
import { purchases } from './purchases.js'
import { auth } from './auth.js'
import Notification from './Notification.jsx'

function Checkout() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState(null)
  const [user, setUser] = useState(auth.getUser())

  // Payment form state
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [cvv, setCvv] = useState('')
  const [billingAddress, setBillingAddress] = useState('')
  const [billingCity, setBillingCity] = useState('')
  const [billingZip, setBillingZip] = useState('')
  const [billingCountry, setBillingCountry] = useState('US')

  useEffect(() => {
    // Check if user is logged in
    const currentUser = auth.getUser()
    if (!currentUser) {
      window.location.hash = '/login'
      return
    }
    
    setUser(currentUser)

    // Load cart items from cart manager (ensure cart is initialized)
    cart.init()
    const cartItems = cart.getItems()
    
    if (!cartItems || cartItems.length === 0) {
      // Redirect if cart is empty
      window.location.hash = '/'
      return
    }
    
    setItems([...cartItems])
    
    // Listen for cart changes
    const handleCartChange = () => {
      const updatedItems = cart.getItems()
      if (updatedItems.length === 0) {
        window.location.hash = '/'
      } else {
        setItems([...updatedItems])
      }
    }
    
    window.addEventListener('cartchange', handleCartChange)
    
    return () => {
      window.removeEventListener('cartchange', handleCartChange)
    }
  }, [])

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = matches && matches[0] || ''
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(' ')
    } else {
      return v
    }
  }

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4)
    }
    return v
  }

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value)
    if (formatted.length <= 19) {
      setCardNumber(formatted)
    }
  }

  const handleExpiryChange = (e) => {
    const formatted = formatExpiry(e.target.value)
    if (formatted.length <= 5) {
      setExpiryDate(formatted)
    }
  }

  const handleCvvChange = (e) => {
    const v = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    if (v.length <= 3) {
      setCvv(v)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!cardNumber || cardNumber.replace(/\s/g, '').length < 16) {
      setNotification({ message: 'Please enter a valid card number', type: 'error' })
      setTimeout(() => setNotification(null), 3000)
      return
    }
    if (!cardName.trim()) {
      setNotification({ message: 'Please enter cardholder name', type: 'error' })
      setTimeout(() => setNotification(null), 3000)
      return
    }
    if (!expiryDate || expiryDate.length < 5) {
      setNotification({ message: 'Please enter expiry date (MM/YY)', type: 'error' })
      setTimeout(() => setNotification(null), 3000)
      return
    }
    if (!cvv || cvv.length < 3) {
      setNotification({ message: 'Please enter CVV', type: 'error' })
      setTimeout(() => setNotification(null), 3000)
      return
    }
    if (!billingAddress.trim()) {
      setNotification({ message: 'Please enter billing address', type: 'error' })
      setTimeout(() => setNotification(null), 3000)
      return
    }
    if (!billingCity.trim()) {
      setNotification({ message: 'Please enter city', type: 'error' })
      setTimeout(() => setNotification(null), 3000)
      return
    }
    if (!billingZip.trim()) {
      setNotification({ message: 'Please enter zip code', type: 'error' })
      setTimeout(() => setNotification(null), 3000)
      return
    }

    setLoading(true)
    setNotification(null)

    try {
      // Validate we have items
      if (!items || items.length === 0) {
        throw new Error('Cart is empty. Please add items to your cart.')
      }

      // In a real app, this would process payment through a payment gateway
      // For now, we'll simulate a successful payment
      const paymentData = {
        items: items.map(item => ({
          id: item.id,
          type: item.type,
          title: item.title || item.name || 'Item',
          price: item.priceNum || item.price || 0
        })),
        total: cart.getTotal(),
        paymentMethod: {
          cardNumber: cardNumber.replace(/\s/g, ''),
          cardName,
          expiryDate,
          cvv
        },
        billing: {
          name: cardName,
          email: user?.email || '',
          address: billingAddress,
          city: billingCity,
          zip: billingZip,
          country: billingCountry
        }
      }

      console.log('Sending payment request:', { 
        itemsCount: paymentData.items.length, 
        total: paymentData.total,
        userId: user?._id 
      })

      // Call backend payment endpoint
      const res = await fetch('http://localhost:3000/api/payments/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        mode: 'cors',
        body: JSON.stringify(paymentData)
      })

      console.log('Payment response status:', res.status)

      if (!res.ok) {
        const contentType = res.headers.get('content-type')
        const isJson = contentType && contentType.includes('application/json')
        
        if (isJson) {
          const errorData = await res.json()
          throw new Error(errorData.error || 'Payment processing failed')
        } else {
          const errorText = await res.text()
          throw new Error(errorText || 'Payment processing failed')
        }
      }

      const data = await res.json()

      // On success: add items to purchases, clear cart and redirect
      // Reload purchases first to ensure we have the latest items
      purchases.items = purchases.getItems()
      
      // Save purchased items to localStorage
      const purchasedItems = items.map(item => ({
        id: item.id,
        type: item.type,
        title: item.title,
        by: item.by || '',
        price: item.price,
        priceNum: item.priceNum,
        img: item.img || '',
        genre: item.genre || '',
        bpm: item.bpm || '',
        key: item.key || ''
      }))
      
      purchases.addItems(purchasedItems)
      cart.clear()
      
      setNotification({ 
        message: `Payment successful! Order #${data.order.orderId}. Redirecting to purchases...`,
        type: 'success'
      })
      
      // Dispatch event to update purchases
      window.dispatchEvent(new Event('purchaseschange'))
      
      setTimeout(() => {
        window.location.hash = '/purchases'
      }, 2000)
    } catch (error) {
      console.error('Payment error:', error)
      setNotification({ 
        message: error.message || 'Payment failed. Please try again.',
        type: 'error'
      })
      setTimeout(() => setNotification(null), 5000)
    } finally {
      setLoading(false)
    }
  }

  const total = cart.getTotal()
  const tax = total * 0.1 // 10% tax
  const finalTotal = total + tax

  if (!user) {
    return null
  }

  return (
    <div className="checkout">
      {notification && notification.message && (
        <Notification
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}
      <NavBar />
      <main className="checkout-main">
        <div className="checkout-container">
          <h1>Checkout</h1>

          <div className="checkout-content">
            <div className="checkout-form-section">
              <h2>Payment Information</h2>
              
              <form className="checkout-form" onSubmit={handleSubmit}>
                <div className="checkout-field">
                  <label className="checkout-label">Card Number</label>
                  <input
                    className="checkout-input"
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    maxLength={19}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label className="checkout-label">Cardholder Name</label>
                  <input
                    className="checkout-input"
                    type="text"
                    placeholder="John Doe"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    required
                  />
                </div>

                <div className="checkout-field-group">
                  <div className="checkout-field">
                    <label className="checkout-label">Expiry Date</label>
                    <input
                      className="checkout-input"
                      type="text"
                      placeholder="MM/YY"
                      value={expiryDate}
                      onChange={handleExpiryChange}
                      maxLength={5}
                      required
                    />
                  </div>
                  <div className="checkout-field">
                    <label className="checkout-label">CVV</label>
                    <input
                      className="checkout-input"
                      type="text"
                      placeholder="123"
                      value={cvv}
                      onChange={handleCvvChange}
                      maxLength={3}
                      required
                    />
                  </div>
                </div>

                <h3 className="checkout-section-title">Billing Address</h3>

                <div className="checkout-field">
                  <label className="checkout-label">Address</label>
                  <input
                    className="checkout-input"
                    type="text"
                    placeholder="123 Main Street"
                    value={billingAddress}
                    onChange={(e) => setBillingAddress(e.target.value)}
                    required
                  />
                </div>

                <div className="checkout-field-group">
                  <div className="checkout-field">
                    <label className="checkout-label">City</label>
                    <input
                      className="checkout-input"
                      type="text"
                      placeholder="New York"
                      value={billingCity}
                      onChange={(e) => setBillingCity(e.target.value)}
                      required
                    />
                  </div>
                  <div className="checkout-field">
                    <label className="checkout-label">Zip Code</label>
                    <input
                      className="checkout-input"
                      type="text"
                      placeholder="10001"
                      value={billingZip}
                      onChange={(e) => setBillingZip(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="checkout-field">
                  <label className="checkout-label">Country</label>
                  <select
                    className="checkout-input"
                    value={billingCountry}
                    onChange={(e) => setBillingCountry(e.target.value)}
                    required
                  >
                    <option value="US">United States</option>
                    <option value="UK">United Kingdom</option>
                    <option value="CA">Canada</option>
                    <option value="AU">Australia</option>
                    <option value="DE">Germany</option>
                    <option value="FR">France</option>
                    <option value="IT">Italy</option>
                    <option value="ES">Spain</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="checkout-submit-btn"
                  disabled={loading || items.length === 0}
                >
                  {loading ? 'Processing...' : `Pay $${finalTotal.toFixed(2)}`}
                </button>
              </form>
            </div>

            <div className="checkout-summary">
              <h2>Order Summary</h2>
              
              <div className="checkout-items">
                {items.map((item, idx) => (
                  <div key={`${item.id}-${item.type}-${idx}`} className="checkout-item">
                    <img src={item.img} alt={item.title} className="checkout-item__img" />
                    <div className="checkout-item__info">
                      <div className="checkout-item__title">{item.title}</div>
                      <div className="checkout-item__by">{item.by}</div>
                    </div>
                    <div className="checkout-item__price">{item.price}</div>
                  </div>
                ))}
              </div>

              <div className="checkout-totals">
                <div className="checkout-total-row">
                  <span>Subtotal</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="checkout-total-row">
                  <span>Tax (10%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="checkout-total-row checkout-total-row--final">
                  <span>Total</span>
                  <span>${finalTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="checkout-security">
                <span className="checkout-security-icon">🔒</span>
                <span>Secure payment processing</span>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Checkout

