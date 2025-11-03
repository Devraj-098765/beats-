import { useEffect, useState } from 'react'
import './MyOrder.css'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'

function MyOrder() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const res = await fetch('http://localhost:3000/api/payments/orders', {
        method: 'GET',
        credentials: 'include',
        mode: 'cors'
      })

      if (res.ok) {
        const data = await res.json()
        setOrders(data.orders || [])
      } else {
        if (res.status === 401) {
          window.location.hash = '/login'
        } else {
          const contentType = res.headers.get('content-type')
          const isJson = contentType && contentType.includes('application/json')
          
          if (isJson) {
            const errorData = await res.json()
            setError(errorData.error || 'Failed to load orders')
          } else {
            const errorText = await res.text()
            setError(errorText || `Failed to load orders (status ${res.status})`)
          }
        }
      }
    } catch (err) {
      console.error('Orders fetch error:', err)
      setError(err.message || 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="my-order">
        <NavBar />
        <main className="my-order-main">
          <div className="my-order-container">
            <div className="my-order-loading">Loading...</div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="my-order">
      <NavBar />
      <main className="my-order-main">
        <div className="my-order-container">
          <h1>My Orders</h1>

          {error && (
            <div className="my-order-error">{error}</div>
          )}

          {orders.length === 0 ? (
            <div className="my-order-empty">
              <p>You don't have any orders yet.</p>
              <a href="#/tracks" className="my-order-browse-btn">Browse Tracks</a>
            </div>
          ) : (
            <div className="my-order-list">
              {orders.map((order, idx) => (
                <div key={order.orderId || order.id || idx} className="my-order-item">
                  <div className="my-order-header">
                    <h3>Order #{order.orderId || order.id || `ORD-${idx + 1}`}</h3>
                    <span className="my-order-date">
                      {order.date ? new Date(order.date).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      }) : 'N/A'}
                    </span>
                  </div>
                  <div className="my-order-status">
                    <span className={`status-badge ${order.status?.toLowerCase() || 'pending'}`}>
                      {order.status || 'Pending'}
                    </span>
                  </div>
                  <div className="my-order-items">
                    {order.items && order.items.length > 0 ? (
                      order.items.map((item, itemIdx) => (
                        <div key={itemIdx} className="my-order-item-detail">
                          <div>
                            <span>{item.name || item.title || 'Item'}</span>
                            {item.by && <span className="my-order-item-by"> by {item.by}</span>}
                          </div>
                          <span>${typeof item.price === 'number' ? item.price.toFixed(2) : (item.price || '0.00')}</span>
                        </div>
                      ))
                    ) : (
                      <p>No items in this order</p>
                    )}
                  </div>
                  <div className="my-order-total">
                    {order.subtotal && (
                      <div className="my-order-subtotal">Subtotal: ${order.subtotal.toFixed(2)}</div>
                    )}
                    {order.tax && (
                      <div className="my-order-tax">Tax: ${order.tax.toFixed(2)}</div>
                    )}
                    <strong>Total: ${order.total ? order.total.toFixed(2) : '0.00'}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default MyOrder

