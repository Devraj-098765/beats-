import { useEffect, useState } from 'react'
import { cart } from './cart.js'
import './Cart.css'

function Cart({ isOpen, onClose }) {
  const [items, setItems] = useState(cart.items)
  const [isRemoving, setIsRemoving] = useState(null)

  useEffect(() => {
    const handleCartChange = () => {
      setItems([...cart.items])
    }
    
    window.addEventListener('cartchange', handleCartChange)
    setItems([...cart.items])
    
    return () => window.removeEventListener('cartchange', handleCartChange)
  }, [])

  const handleRemove = (itemId, itemType) => {
    setIsRemoving(`${itemId}-${itemType}`)
    setTimeout(() => {
      cart.removeItem(itemId, itemType)
      setIsRemoving(null)
    }, 200)
  }

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      cart.clear()
    }
  }

  const handleCheckout = () => {
    if (items.length === 0) return
    onClose() // Close cart panel
    window.location.hash = '/checkout'
  }

  const total = cart.getTotal()

  if (!isOpen) return null

  return (
    <>
      <div className="cart-overlay" onClick={onClose}></div>
      <div className="cart-panel">
        <div className="cart-header">
          <h2>Cart ({items.length})</h2>
          <button className="cart-close" onClick={onClose} aria-label="Close cart">
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty</p>
            <button className="cart-btn-secondary" onClick={onClose}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item, idx) => (
                <div 
                  key={`${item.id}-${item.type}-${idx}`}
                  className={`cart-item ${isRemoving === `${item.id}-${item.type}` ? 'removing' : ''}`}
                >
                  <img 
                    src={item.img} 
                    alt={item.title}
                    className="cart-item__img"
                  />
                  <div className="cart-item__info">
                    <h3 className="cart-item__title">{item.title}</h3>
                    <div className="cart-item__by">{item.by}</div>
                    <div className="cart-item__price">{item.price}</div>
                  </div>
                  <button
                    className="cart-item__remove"
                    onClick={() => handleRemove(item.id, item.type)}
                    aria-label="Remove from cart"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span className="cart-total__label">Total:</span>
                <span className="cart-total__amount">${total.toFixed(2)}</span>
              </div>
              <div className="cart-actions">
                <button className="cart-btn-secondary" onClick={handleClear}>
                  Clear Cart
                </button>
                <button className="cart-btn-primary" onClick={handleCheckout}>
                  Checkout
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}

export default Cart

