import { useState, useMemo } from 'react'
import './SoundKits.css'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'
import { cart } from './cart.js'
import Notification from './Notification.jsx'
import DownloadModal from './DownloadModal.jsx'

const categories = [
  'All',
  'Drum Kits',
  'One-Shots',
  'MIDI Packs',
  'Vocal Samples',
  '808s',
  'Melody Loops',
  'FX & Transitions'
]

const soundKits = [
  { img: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1200&auto=format&fit=crop', title: 'TRAP GODS VOL. 1', by: 'Drumsmith', category: 'Drum Kits', items: '120 Samples', itemsNum: 120, price: '$29.99', priceNum: 29.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?q=80&w=1200&auto=format&fit=crop', title: 'HIP HOP ESSENTIALS', by: 'Beat Factory', category: 'Drum Kits', items: '80 Samples', itemsNum: 80, price: '$24.99', priceNum: 24.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1520975922284-8b456906c813?q=80&w=1200&auto=format&fit=crop', title: '808 COLLECTION', by: 'Bass Master', category: '808s', items: '50 Samples', itemsNum: 50, price: '$19.99', priceNum: 19.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=1200&auto=format&fit=crop', title: 'VOCAL HOOKS PACK', by: 'VocalVault', category: 'Vocal Samples', items: '30 Hooks', itemsNum: 30, price: '$34.99', priceNum: 34.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop', title: 'MIDI MELODIES VOL. 2', by: 'KeyMaster', category: 'MIDI Packs', items: '100 MIDI Files', itemsNum: 100, price: '$27.50', priceNum: 27.50, format: 'MIDI' },
  { img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop', title: 'ONE-SHOT COLLECTION', by: 'SampleKing', category: 'One-Shots', items: '200 One-Shots', itemsNum: 200, price: '$22.99', priceNum: 22.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=1200&auto=format&fit=crop', title: 'DRILL BEATS KIT', by: 'UK Drill', category: 'Drum Kits', items: '90 Samples', itemsNum: 90, price: '$26.99', priceNum: 26.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1520975922284-8b456906c813?q=80&w=1200&auto=format&fit=crop', title: 'MELODY LOOPS PACK', by: 'Melodic Minds', category: 'Melody Loops', items: '60 Loops', itemsNum: 60, price: '$31.99', priceNum: 31.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=1200&auto=format&fit=crop', title: 'FX TRANSITIONS', by: 'FX Lab', category: 'FX & Transitions', items: '40 FX', itemsNum: 40, price: '$18.99', priceNum: 18.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop', title: 'AFROBEATS KIT', by: 'AfroSounds', category: 'Drum Kits', items: '100 Samples', itemsNum: 100, price: '$28.50', priceNum: 28.50, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop', title: 'R&B VOCAL PACK', by: 'Soulful Vocals', category: 'Vocal Samples', items: '25 Hooks', itemsNum: 25, price: '$32.99', priceNum: 32.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=1200&auto=format&fit=crop', title: 'CLASSIC 808s', by: 'Bass Legend', category: '808s', items: '35 Samples', itemsNum: 35, price: '$16.99', priceNum: 16.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1520975922284-8b456906c813?q=80&w=1200&auto=format&fit=crop', title: 'POP MIDI PACK', by: 'Pop Producer', category: 'MIDI Packs', items: '75 MIDI Files', itemsNum: 75, price: '$29.50', priceNum: 29.50, format: 'MIDI' },
  { img: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=1200&auto=format&fit=crop', title: 'HARD HITTERS', by: 'Punch Drums', category: 'One-Shots', items: '150 One-Shots', itemsNum: 150, price: '$21.99', priceNum: 21.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop', title: 'AMBIENT FX', by: 'Atmosphere Co', category: 'FX & Transitions', items: '50 FX', itemsNum: 50, price: '$19.99', priceNum: 19.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop', title: 'ELECTRONIC LOOPS', by: 'EDM Samples', category: 'Melody Loops', items: '45 Loops', itemsNum: 45, price: '$27.99', priceNum: 27.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=1200&auto=format&fit=crop', title: 'BOOM BAP KIT', by: 'Old School', category: 'Drum Kits', items: '70 Samples', itemsNum: 70, price: '$23.99', priceNum: 23.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1520975922284-8b456906c813?q=80&w=1200&auto=format&fit=crop', title: 'VOCAL CHANTS', by: 'Vocal Power', category: 'Vocal Samples', items: '20 Hooks', itemsNum: 20, price: '$25.99', priceNum: 25.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=1200&auto=format&fit=crop', title: 'DEEP 808s', by: 'Sub Bass', category: '808s', items: '40 Samples', itemsNum: 40, price: '$17.99', priceNum: 17.99, format: 'WAV' },
  { img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop', title: 'TRAP MIDI VOL. 3', by: 'Trap Keys', category: 'MIDI Packs', items: '120 MIDI Files', itemsNum: 120, price: '$30.99', priceNum: 30.99, format: 'MIDI' },
  { img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop', title: 'CLAP COLLECTION', by: 'Clap Master', category: 'One-Shots', items: '180 One-Shots', itemsNum: 180, price: '$20.99', priceNum: 20.99, format: 'WAV' },
]

function SoundKits() {
  const [sortBy, setSortBy] = useState('popular')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [notification, setNotification] = useState(null)
  const [downloadModalOpen, setDownloadModalOpen] = useState(false)
  const [selectedKit, setSelectedKit] = useState(null)

  const sortedKits = useMemo(() => {
    let filtered = selectedCategory === 'All' 
      ? [...soundKits] 
      : soundKits.filter(k => k.category === selectedCategory)
    
    switch(sortBy) {
      case 'popular':
        return filtered
      case 'newest':
        return [...filtered].reverse()
      case 'price-low':
        return [...filtered].sort((a, b) => a.priceNum - b.priceNum)
      case 'price-high':
        return [...filtered].sort((a, b) => b.priceNum - a.priceNum)
      case 'most-items':
        return [...filtered].sort((a, b) => b.itemsNum - a.itemsNum)
      default:
        return filtered
    }
  }, [sortBy, selectedCategory])

  const handleAddToCart = (kit) => {
    const item = {
      id: kit.title,
      type: 'soundkit',
      title: kit.title,
      by: kit.by,
      price: kit.price,
      priceNum: kit.priceNum,
      img: kit.img
    }
    const added = cart.addItem(item)
    if (added) {
      setNotification({ message: 'Added to cart', type: 'success' })
      setTimeout(() => setNotification(null), 2000)
    } else {
      setNotification({ message: 'Already in cart', type: 'info' })
      setTimeout(() => setNotification(null), 2000)
    }
  }

  const handleDownloadClick = (kit) => {
    setSelectedKit(kit)
    setDownloadModalOpen(true)
  }

  const handleDownload = (format) => {
    try {
      // In a real app, this would download the actual file in the selected format
      if (selectedKit) {
        setNotification({ message: `Download started: ${selectedKit.title} (${format.toUpperCase()})` })
        
        // Simulate download - in production, you would make an API call here
        // Example: window.open(`/api/download/${selectedKit.id}?format=${format}`, '_blank')
        
        setTimeout(() => setNotification(null), 3000)
      }
    } catch (error) {
      console.error('Download error:', error)
      setNotification({ message: 'Download failed. Please try again.' })
      setTimeout(() => setNotification(null), 3000)
    }
  }

  return (
    <div className="soundkits">
      {notification && (
        <Notification
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}
      <DownloadModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
        item={selectedKit}
        onDownload={handleDownload}
      />
      <NavBar />
      <main className="soundkits-main">
        <div className="soundkits-container">
          <div className="soundkits-head">
            <h1>Sound Kits</h1>
            <div className="soundkits-stats">
              <span>{sortedKits.length} kits available</span>
            </div>
          </div>

          <div className="soundkits-categories">
            {categories.map((category, i) => (
              <button 
                key={i} 
                className={`soundkits-category-btn${selectedCategory === category ? ' is-active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="soundkits-filters">
            <div className="soundkits-search">
              <span className="soundkits-search__icon">🔍</span>
              <input className="soundkits-search__input" placeholder="Search sound kits, producers, or tags..." />
            </div>
            <div className="soundkits-filter-group">
              <select 
                className="soundkits-filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="popular">Sort by: Popular</option>
                <option value="newest">Sort by: Newest</option>
                <option value="price-low">Sort by: Price: Low to High</option>
                <option value="price-high">Sort by: Price: High to Low</option>
                <option value="most-items">Sort by: Most Items</option>
              </select>
              <select className="soundkits-filter-select">
                <option>All Formats</option>
                <option>WAV</option>
                <option>MIDI</option>
                <option>MP3</option>
                <option>FLAC</option>
              </select>
              <button className="soundkits-filter-btn">Category ▾</button>
              <button className="soundkits-filter-btn">Price ▾</button>
            </div>
          </div>

          <div className="soundkits-grid">
            {sortedKits.map((kit, idx) => (
              <article key={idx} className="soundkits-item">
                <a className="soundkits-thumb" href="#">
                  <img src={kit.img} alt={kit.title} />
                  <div className="soundkits-badge">
                    <span className="soundkits-badge__format">{kit.format}</span>
                  </div>
                </a>
                <div className="soundkits-info">
                  <h3 className="soundkits-item__title">{kit.title}</h3>
                  <div className="soundkits-item__by">{kit.by}</div>
                  <div className="soundkits-item__meta">
                    <span className="soundkits-meta-tag">{kit.category}</span>
                    <span className="soundkits-meta-tag">{kit.items}</span>
                  </div>
                  <div className="soundkits-item__footer">
                    <button className="soundkits-price">{kit.price}</button>
                    <div className="soundkits-item__actions">
                      <button 
                        className={`soundkits-cart ${cart.isInCart(kit.title, 'soundkit') ? 'in-cart' : ''}`}
                        aria-label="Add to cart"
                        onClick={() => handleAddToCart(kit)}
                        title={cart.isInCart(kit.title, 'soundkit') ? 'Already in cart' : 'Add to cart'}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M6 6h15l-2 8H8L6 6Z" stroke="currentColor" strokeWidth="2"/>
                          <circle cx="9" cy="20" r="1.5" fill="currentColor"/>
                          <circle cx="18" cy="20" r="1.5" fill="currentColor"/>
                        </svg>
                      </button>
                      <button 
                        className="soundkits-download"
                        aria-label="Download"
                        onClick={() => handleDownloadClick(kit)}
                        title="Download"
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M12 3v12m0 0l-4-4m4 4l4-4M3 21h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                    </div>
                  </div>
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

export default SoundKits

