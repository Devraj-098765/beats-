import { useState, useMemo, useEffect, useRef } from 'react'
import './Tracks.css'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'
import { cart } from './cart.js'
import { favorites } from './favorites.js'
import { purchases } from './purchases.js'
import { auth } from './auth.js'
import Notification from './Notification.jsx'
import DownloadModal from './DownloadModal.jsx'
import { IconHeart } from './icons.jsx'

const genres = [
  'All',
  'Hip Hop',
  'Trap',
  'R&B',
  'Pop',
  'Drill',
  'Afrobeats',
  'Hyperpop',
  'Electronic',
  'Rock'
]

const tracks = [
  { img: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=800&auto=format&fit=crop', title: 'LEAN', by: 'Diamond Style', genre: 'Trap', price: '$17.95', priceNum: 17.95, bpm: 140, key: 'C#m' },
  { img: 'https://images.unsplash.com/photo-1520975922284-8b456906c813?q=80&w=800&auto=format&fit=crop', title: 'MIDNIGHT DRIVE', by: 'Diamond Style', genre: 'Hip Hop', price: '$17.95', priceNum: 17.95, bpm: 128, key: 'Am' },
  { img: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=800&auto=format&fit=crop', title: 'GLITCH MASK', by: 'Beast Inside Beats', genre: 'Electronic', price: '$17.00', priceNum: 17.00, bpm: 145, key: 'Fm' },
  { img: 'https://images.unsplash.com/photo-1520975922284-8b456906c813?q=80&w=800&auto=format&fit=crop', title: 'RED RUM', by: 'Gotenkeys', genre: 'Trap', price: '$39.99', priceNum: 39.99, bpm: 135, key: 'Dm' },
  { img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop', title: 'PLATINUM PACK', by: 'Dakota Parker', genre: 'Hip Hop', price: '$25.00', priceNum: 25.00, bpm: 130, key: 'Gm' },
  { img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=800&auto=format&fit=crop', title: 'FANCY', by: 'CODE.441', genre: 'Pop', price: '$9.99', priceNum: 9.99, bpm: 120, key: 'C' },
  { img: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=800&auto=format&fit=crop', title: 'DARK NIGHTS', by: 'Noir Beats', genre: 'Drill', price: '$19.99', priceNum: 19.99, bpm: 140, key: 'Bm' },
  { img: 'https://images.unsplash.com/photo-1520975922284-8b456906c813?q=80&w=800&auto=format&fit=crop', title: 'WAVE RIDER', by: 'Ocean Sounds', genre: 'Afrobeats', price: '$15.99', priceNum: 15.99, bpm: 110, key: 'F' },
  { img: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=800&auto=format&fit=crop', title: 'SYNTH DREAMS', by: 'Digital Pulse', genre: 'Hyperpop', price: '$22.50', priceNum: 22.50, bpm: 160, key: 'Em' },
  { img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop', title: 'SOULFUL VIBES', by: 'Smooth Operator', genre: 'R&B', price: '$18.75', priceNum: 18.75, bpm: 90, key: 'A#' },
  { img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=800&auto=format&fit=crop', title: 'ELECTRIC STORM', by: 'Voltage Beats', genre: 'Electronic', price: '$21.99', priceNum: 21.99, bpm: 128, key: 'D#' },
  { img: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=800&auto=format&fit=crop', title: 'ROCK ANTHEM', by: 'Guitar Hero', genre: 'Rock', price: '$16.50', priceNum: 16.50, bpm: 140, key: 'E' },
  { img: 'https://images.unsplash.com/photo-1520975922284-8b456906c813?q=80&w=800&auto=format&fit=crop', title: 'CHILL WAVES', by: 'Beach Vibes', genre: 'Trap', price: '$14.99', priceNum: 14.99, bpm: 95, key: 'G' },
  { img: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=800&auto=format&fit=crop', title: 'NIGHT CITY', by: 'Urban Dreams', genre: 'Hip Hop', price: '$20.00', priceNum: 20.00, bpm: 115, key: 'Cm' },
  { img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop', title: 'LOVE NOTES', by: 'Romantic Beats', genre: 'R&B', price: '$17.25', priceNum: 17.25, bpm: 85, key: 'B' },
  { img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=800&auto=format&fit=crop', title: 'BASS DROP', by: 'Subwoofer King', genre: 'Trap', price: '$23.99', priceNum: 23.99, bpm: 150, key: 'F#m' },
  { img: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=800&auto=format&fit=crop', title: 'SUNSET DRIVE', by: 'Golden Hour', genre: 'Pop', price: '$16.75', priceNum: 16.75, bpm: 105, key: 'A' },
  { img: 'https://images.unsplash.com/photo-1520975922284-8b456906c813?q=80&w=800&auto=format&fit=crop', title: 'CYBER PUNK', by: 'Neon Nights', genre: 'Electronic', price: '$24.50', priceNum: 24.50, bpm: 135, key: 'Dm' },
  { img: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=800&auto=format&fit=crop', title: 'FLOW STATE', by: 'Lyric Master', genre: 'Drill', price: '$19.50', priceNum: 19.50, bpm: 142, key: 'G#m' },
  { img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop', title: 'MELODIC DREAMS', by: 'Harmony Maker', genre: 'Afrobeats', price: '$15.25', priceNum: 15.25, bpm: 108, key: 'E' },
  { img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=800&auto=format&fit=crop', title: 'SPACE ODYSSEY', by: 'Cosmic Beats', genre: 'Hyperpop', price: '$27.99', priceNum: 27.99, bpm: 155, key: 'C#' },
  { img: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?q=80&w=800&auto=format&fit=crop', title: 'RETRO WAVES', by: 'Vintage Vibes', genre: 'Rock', price: '$18.99', priceNum: 18.99, bpm: 125, key: 'B' },
]

function Tracks() {
  const [sortBy, setSortBy] = useState('popular')
  const [selectedGenre, setSelectedGenre] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [notification, setNotification] = useState(null)
  const [downloadModalOpen, setDownloadModalOpen] = useState(false)
  const [selectedTrack, setSelectedTrack] = useState(null)
  const [user, setUser] = useState(auth.getUser())
  const [, forceUpdate] = useState(0)
  const isMountedRef = useRef(true)

  // Get search query from URL on mount and when hash changes
  useEffect(() => {
    const getSearchFromURL = () => {
      const hash = window.location.hash
      const parts = hash.split('?')
      if (parts.length > 1) {
        const urlParams = new URLSearchParams(parts[1])
        const search = urlParams.get('search')
        if (search) {
          setSearchQuery(decodeURIComponent(search))
        } else {
          setSearchQuery('')
        }
      } else {
        setSearchQuery('')
      }
    }
    
    getSearchFromURL()
    
    // Listen for hash changes
    const handleHashChange = () => {
      getSearchFromURL()
    }
    window.addEventListener('hashchange', handleHashChange)
    
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    isMountedRef.current = true
    
    const handleAuthChange = () => {
      if (isMountedRef.current) {
        setUser(auth.getUser())
      }
    }
    const handleFavoritesChange = () => {
      // Force re-render to update favorite buttons
      if (isMountedRef.current) {
        forceUpdate(prev => prev + 1)
      }
    }
    const handlePurchasesChange = () => {
      // Force re-render to update download buttons
      if (isMountedRef.current) {
        forceUpdate(prev => prev + 1)
      }
    }
    window.addEventListener('authchange', handleAuthChange)
    window.addEventListener('favoriteschange', handleFavoritesChange)
    window.addEventListener('purchaseschange', handlePurchasesChange)
    return () => {
      isMountedRef.current = false
      window.removeEventListener('authchange', handleAuthChange)
      window.removeEventListener('favoriteschange', handleFavoritesChange)
      window.removeEventListener('purchaseschange', handlePurchasesChange)
    }
  }, [])

  const sortedTracks = useMemo(() => {
    let filtered = selectedGenre === 'All' 
      ? [...tracks] 
      : tracks.filter(t => t.genre === selectedGenre)
    
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim()
      filtered = filtered.filter(track => 
        track.title.toLowerCase().includes(query) ||
        track.by.toLowerCase().includes(query) ||
        track.genre.toLowerCase().includes(query)
      )
    }
    
    switch(sortBy) {
      case 'popular':
        return filtered
      case 'newest':
        return [...filtered].reverse()
      case 'price-low':
        return [...filtered].sort((a, b) => a.priceNum - b.priceNum)
      case 'price-high':
        return [...filtered].sort((a, b) => b.priceNum - a.priceNum)
      case 'bpm':
        return [...filtered].sort((a, b) => b.bpm - a.bpm)
      default:
        return filtered
    }
  }, [sortBy, selectedGenre, searchQuery])

  const handleAddToCart = (track) => {
    const item = {
      id: track.title,
      type: 'track',
      title: track.title,
      by: track.by,
      price: track.price,
      priceNum: track.priceNum,
      img: track.img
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

  const handleDownloadClick = (track) => {
    // Check if user is logged in
    if (!user) {
      setNotification({ message: 'Please login to download tracks', type: 'info' })
      setTimeout(() => setNotification(null), 2000)
      return
    }

    // Always open download modal first (like SoundKits page)
    setSelectedTrack(track)
    setDownloadModalOpen(true)
  }

  const handleDownload = (format) => {
    try {
      // Store track info before any async operations
      const trackToDownload = selectedTrack
      
      if (!trackToDownload) {
        console.warn('No track selected for download')
        return
      }

      // Check if track is purchased
      const isPurchased = purchases.isPurchased(trackToDownload.title, 'track')
      
      if (!isPurchased) {
        // Track is not purchased - add to cart and redirect to checkout
        const item = {
          id: trackToDownload.title,
          type: 'track',
          title: trackToDownload.title,
          by: trackToDownload.by,
          price: trackToDownload.price,
          priceNum: trackToDownload.priceNum,
          img: trackToDownload.img,
          genre: trackToDownload.genre,
          bpm: trackToDownload.bpm,
          key: trackToDownload.key
        }
        
        const added = cart.addItem(item)
        
        setTimeout(() => {
          if (isMountedRef.current) {
            if (added) {
              setNotification({ 
                message: 'Added to cart. Redirecting to checkout...', 
                type: 'success' 
              })
            } else {
              setNotification({ 
                message: 'Already in cart. Redirecting to checkout...', 
                type: 'info' 
              })
            }
            
            setTimeout(() => {
              if (isMountedRef.current) {
                window.location.hash = '/checkout'
              }
            }, 1500)
          }
        }, 150)
        return
      }

      // Track is purchased - proceed with download
      setTimeout(() => {
        if (isMountedRef.current) {
          setNotification({ 
            message: `Download started: ${trackToDownload.title} (${format.toUpperCase()})`, 
            type: 'success' 
          })
          
          // Simulate download - in production, you would make an API call here
          // Example: 
          // const link = document.createElement('a')
          // link.href = `/api/download/${trackToDownload.id}?format=${format}`
          // link.download = `${trackToDownload.title}.${format}`
          // link.click()
          
          setTimeout(() => {
            if (isMountedRef.current) {
              setNotification(null)
            }
          }, 3000)
        }
      }, 150)
    } catch (error) {
      console.error('Download error:', error)
      setTimeout(() => {
        if (isMountedRef.current) {
          setNotification({ message: 'Download failed. Please try again.', type: 'error' })
          setTimeout(() => {
            if (isMountedRef.current) {
              setNotification(null)
            }
          }, 3000)
        }
      }, 150)
    }
  }

  const handleToggleFavorite = (track) => {
    if (!user) {
      setNotification({ message: 'Please login to add favorites', type: 'info' })
      setTimeout(() => setNotification(null), 2000)
      return
    }

    const item = {
      id: track.title,
      type: 'track',
      title: track.title,
      by: track.by,
      price: track.price,
      priceNum: track.priceNum,
      img: track.img,
      genre: track.genre,
      bpm: track.bpm,
      key: track.key
    }

    const isFavorite = favorites.isFavorite(track.title, 'track')
    
    if (isFavorite) {
      favorites.removeItem(track.title, 'track')
      setNotification({ message: 'Removed from favorites', type: 'info' })
    } else {
      favorites.addItem(item)
      setNotification({ message: 'Added to favorites', type: 'success' })
    }
    
    setTimeout(() => setNotification(null), 2000)
  }

  return (
    <div className="tracks">
      {notification && (
        <Notification
          message={notification.message || 'Notification'}
          onClose={() => {
            try {
              setNotification(null)
            } catch (error) {
              console.error('Error closing notification:', error)
            }
          }}
        />
      )}
      <DownloadModal
        isOpen={downloadModalOpen}
        onClose={() => {
          try {
            setDownloadModalOpen(false)
          } catch (error) {
            console.error('Error closing download modal:', error)
          }
        }}
        item={selectedTrack}
        onDownload={handleDownload}
      />
      <NavBar />
      <main className="tracks-main">
        <div className="tracks-container">
          <div className="tracks-head">
            <h1>Browse Tracks</h1>
            <div className="tracks-stats">
              <span>{sortedTracks.length} tracks available</span>
            </div>
          </div>

          <div className="tracks-genres">
            {genres.map((genre, i) => (
              <button 
                key={i} 
                className={`tracks-genre-btn${selectedGenre === genre ? ' is-active' : ''}`}
                onClick={() => setSelectedGenre(genre)}
              >
                {genre}
              </button>
            ))}
          </div>

          <div className="tracks-filters">
            <div className="tracks-search">
              <span className="tracks-search__icon">🔍</span>
              <input 
                className="tracks-search__input" 
                placeholder="Search tracks, artists, or tags..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="tracks-filter-group">
              <select 
                className="tracks-filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="popular">Sort by: Popular</option>
                <option value="newest">Sort by: Newest</option>
                <option value="price-low">Sort by: Price: Low to High</option>
                <option value="price-high">Sort by: Price: High to Low</option>
                <option value="bpm">Sort by: BPM</option>
              </select>
              <select className="tracks-filter-select">
                <option>All Keys</option>
                <option>A</option>
                <option>A#</option>
                <option>B</option>
                <option>C</option>
                <option>C#</option>
                <option>D</option>
                <option>D#</option>
                <option>E</option>
                <option>F</option>
                <option>F#</option>
                <option>G</option>
                <option>G#</option>
              </select>
              <button className="tracks-filter-btn">BPM ▾</button>
              <button className="tracks-filter-btn">Price ▾</button>
            </div>
          </div>

          <div className="tracks-grid">
            {sortedTracks.map((track, idx) => (
              <article key={idx} className="tracks-item">
                <a className="tracks-thumb" href="#">
                  <img src={track.img} alt={track.title} />
                  <div className="tracks-play">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.9)" opacity="0.9"/>
                      <path d="M10 8l6 4-6 4V8z" fill="rgba(0,0,0,0.8)"/>
                    </svg>
                  </div>
                </a>
                <div className="tracks-info">
                  <h3 className="tracks-item__title">{track.title}</h3>
                  <div className="tracks-item__by">{track.by}</div>
                  <div className="tracks-item__meta">
                    <span className="tracks-meta-tag">{track.genre}</span>
                    <span className="tracks-meta-tag">{track.bpm} BPM</span>
                    <span className="tracks-meta-tag">{track.key}</span>
                  </div>
                  <div className="tracks-item__footer">
                    <button className="tracks-price">{track.price}</button>
                    <div className="tracks-item__actions">
                      <button 
                        className={`tracks-favorite ${favorites.isFavorite(track.title, 'track') ? 'is-favorite' : ''}`}
                        aria-label={favorites.isFavorite(track.title, 'track') ? 'Remove from favorites' : 'Add to favorites'}
                        onClick={() => handleToggleFavorite(track)}
                        title={favorites.isFavorite(track.title, 'track') ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <IconHeart filled={favorites.isFavorite(track.title, 'track')} />
                      </button>
                      <button 
                        className={`tracks-cart ${cart.isInCart(track.title, 'track') ? 'in-cart' : ''}`}
                        aria-label="Add to cart"
                        onClick={() => handleAddToCart(track)}
                        title={cart.isInCart(track.title, 'track') ? 'Already in cart' : 'Add to cart'}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M6 6h15l-2 8H8L6 6Z" stroke="currentColor" strokeWidth="2"/>
                          <circle cx="9" cy="20" r="1.5" fill="currentColor"/>
                          <circle cx="18" cy="20" r="1.5" fill="currentColor"/>
                        </svg>
                      </button>
                      <button 
                        className={`tracks-download ${purchases.isPurchased(track.title, 'track') ? 'is-purchased' : ''}`}
                        aria-label={purchases.isPurchased(track.title, 'track') ? 'Download' : 'Purchase to download'}
                        onClick={() => handleDownloadClick(track)}
                        title={purchases.isPurchased(track.title, 'track') ? 'Download' : 'Purchase this track to download'}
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

export default Tracks

