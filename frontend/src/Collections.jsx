import { useState } from 'react'
import './Collections.css'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'
import { cart } from './cart.js'
import Notification from './Notification.jsx'

const categories = [
  { title: 'New & Notable', img: 'https://images.unsplash.com/photo-1521335629791-ce4aec67dd53?q=80&w=800&auto=format&fit=crop' },
  { title: 'Top Charts', img: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?q=80&w=800&auto=format&fit=crop' },
  { title: 'Exclusive', img: 'https://images.unsplash.com/photo-1520975922284-8b456906c813?q=80&w=800&auto=format&fit=crop' },
  { title: 'Under $50', img: 'https://images.unsplash.com/photo-1553729784-e91953dec042?q=80&w=800&auto=format&fit=crop' },
  { title: 'Hip-Hop', img: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=800&auto=format&fit=crop' },
  { title: 'Trap', img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=800&auto=format&fit=crop' },
  { title: 'R&B', img: 'https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?q=80&w=800&auto=format&fit=crop' },
]

const chips = ['808', 'trap', 'hip hop', 'rap', 'Hiphop', 'rnb', 'beats', 'drake', 'drill', 'type beat', 'boom bap', 'pop', 'dark']

const collections = [
  { img: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=1200&auto=format&fit=crop', title: '100 BEATS FOR $70 (TRAP / HIP-HOP)', by: 'Wendigo', meta: '100 Tracks', price: '$70.00', priceNum: 70.00 },
  { img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop', title: 'KANYE BEATS – 70% OFF', by: 'Morgan', meta: '7 Tracks', price: '$149.00', priceNum: 149.00 },
  { img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop', title: '25 BEATS | Platinum Pack', by: 'Dakota Parker', meta: '25 Tracks', price: '$25.00', priceNum: 25.00 },
  { img: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?q=80&w=1200&auto=format&fit=crop', title: 'THE HIT LIST – VOL. 1', by: 'waytoolost', meta: '97 Tracks', price: '$100.00', priceNum: 100.00 },
  { img: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1200&auto=format&fit=crop', title: '100 Beats for $75 – Unlimited', by: 'Frugi', meta: '100 Tracks', price: '$75.00', priceNum: 75.00 },
]

function Collections() {
  const [notification, setNotification] = useState(null)

  const handleAddToCart = (collection) => {
    const item = {
      id: collection.title,
      type: 'collection',
      title: collection.title,
      by: collection.by,
      price: collection.price,
      priceNum: collection.priceNum,
      img: collection.img
    }
    const added = cart.addItem(item)
    if (added) {
      setNotification({ message: 'Added to cart' })
      setTimeout(() => setNotification(null), 2000)
    } else {
      setNotification({ message: 'Already in cart' })
      setTimeout(() => setNotification(null), 2000)
    }
  }

  return (
    <div className="col">
      {notification && (
        <Notification
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}
      <NavBar />
      <main className="col-main">
        <div className="col-container">
          <div className="col-head">
            <h1>Explore Collections</h1>
            <button className="col-hide">Hide ▴</button>
          </div>

          <div className="col-circles">
            {categories.map((c, i) => (
              <a key={i} href="#" className={`col-circle${i === 1 ? ' is-active' : ''}`}>
                <span className="col-circle__img" style={{ backgroundImage: `url(${c.img})` }} />
                <span className="col-circle__title">{c.title}</span>
              </a>
            ))}
          </div>

          <div className="col-tags">
            <div className="col-search">
              <span className="col-search__icon">🔍</span>
              <input className="col-search__input" placeholder="Search for tags" />
            </div>
            <div className="col-chiprow">
              {chips.map((t) => (
                <a key={t} href="#" className="col-chip">{t}</a>
              ))}
            </div>
          </div>

          <div className="col-filters">
            {['Genre', 'Category', 'Price', 'Mood', 'Instruments'].map((f) => (
              <button key={f} className="col-filter">{f} ▾</button>
            ))}
            <div className="col-cta">
              <button className="col-fav">♡</button>
              <button className="col-layout">▦</button>
              <button className="col-refresh">⟳ Refresh</button>
            </div>
          </div>

          <div className="col-grid">
            {collections.map((it, i) => (
              <article key={i} className="col-item">
                <a className="col-thumb" href="#">
                  <img src={it.img} alt={it.title} />
                </a>
                <h3 className="col-item__title">{it.title}</h3>
                <div className="col-item__meta">{it.by} • {it.meta}</div>
                <div className="col-item__footer">
                  <button className="col-price">{it.price}</button>
                  <button 
                    className={`col-cart ${cart.isInCart(it.title, 'collection') ? 'in-cart' : ''}`}
                    aria-label="Add to cart"
                    onClick={() => handleAddToCart(it)}
                    title={cart.isInCart(it.title, 'collection') ? 'Already in cart' : 'Add to cart'}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M6 6h15l-2 8H8L6 6Z" stroke="currentColor" strokeWidth="2"/>
                      <circle cx="9" cy="20" r="1.5" fill="currentColor"/>
                      <circle cx="18" cy="20" r="1.5" fill="currentColor"/>
                    </svg>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Collections


