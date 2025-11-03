import { useEffect, useState } from 'react'
import './Favorites.css'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'
import { favorites as favoritesManager } from './favorites.js'
import { auth } from './auth.js'

function Favorites() {
  const [favoritesList, setFavoritesList] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    loadFavorites()
    
    // Listen for favorites changes
    const handleFavoritesChange = () => {
      loadFavorites()
    }
    window.addEventListener('favoriteschange', handleFavoritesChange)
    return () => window.removeEventListener('favoriteschange', handleFavoritesChange)
  }, [])

  const loadFavorites = () => {
    try {
      const user = auth.getUser()
      if (!user) {
        window.location.hash = '/login'
        return
      }
      
      const items = favoritesManager.getItems()
      setFavoritesList(items)
    } catch (err) {
      console.error('Favorites load error:', err)
      setError(err.message || 'Failed to load favorites')
    }
  }

  const handleRemoveFavorite = (itemId, itemType) => {
    try {
      favoritesManager.removeItem(itemId, itemType)
      setFavoritesList(favoritesManager.getItems())
    } catch (err) {
      console.error('Remove favorite error:', err)
      setError('Failed to remove favorite')
    }
  }

  return (
    <div className="favorites">
      <NavBar />
      <main className="favorites-main">
        <div className="favorites-container">
          <h1>My Favorites</h1>

          {error && (
            <div className="favorites-error">{error}</div>
          )}

          {favoritesList.length === 0 ? (
            <div className="favorites-empty">
              <p>You don't have any favorites yet.</p>
              <a href="#/tracks" className="favorites-browse-btn">Browse Tracks</a>
            </div>
          ) : (
            <div className="favorites-list">
              {favoritesList.map((item, idx) => (
                <div key={`${item.id}-${item.type}-${idx}`} className="favorites-item">
                  <div className="favorites-item-content">
                    {item.img && (
                      <div className="favorites-item-image">
                        <img src={item.img} alt={item.title || item.name} />
                      </div>
                    )}
                    <div className="favorites-item-info">
                      <h3>{item.title || item.name || 'Favorite Item'}</h3>
                      <p className="favorites-item-desc">{item.by || item.artist || ''}</p>
                      {item.genre && (
                        <span className="favorites-item-genre">{item.genre}</span>
                      )}
                      {item.price && (
                        <span className="favorites-item-price">{item.price}</span>
                      )}
                    </div>
                  </div>
                  <div className="favorites-item-actions">
                    <a href="#/tracks" className="favorites-view-btn">View Track</a>
                    <button 
                      className="favorites-remove-btn" 
                      onClick={() => handleRemoveFavorite(item.id, item.type)}
                      aria-label="Remove from favorites"
                    >
                      Remove
                    </button>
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

export default Favorites

