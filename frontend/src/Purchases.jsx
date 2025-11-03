import { useEffect, useState } from 'react'
import './Purchases.css'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'
import { purchases as purchasesManager } from './purchases.js'
import DownloadModal from './DownloadModal.jsx'

function Purchases() {
  const [purchasedItems, setPurchasedItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [downloadModalOpen, setDownloadModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)

  useEffect(() => {
    loadPurchases()
    
    // Listen for purchases changes
    const handlePurchasesChange = () => {
      loadPurchases()
    }
    window.addEventListener('purchaseschange', handlePurchasesChange)
    return () => window.removeEventListener('purchaseschange', handlePurchasesChange)
  }, [])

  const loadPurchases = () => {
    try {
      const items = purchasesManager.getItems()
      setPurchasedItems(items)
    } catch (err) {
      console.error('Purchases load error:', err)
      setError(err.message || 'Failed to load purchases')
    }
  }

  const handleDownloadClick = (item) => {
    setSelectedItem(item)
    setDownloadModalOpen(true)
  }

  const handleDownload = (format) => {
    try {
      // In a real app, this would download the actual file in the selected format
      if (selectedItem) {
        console.log(`Downloading ${selectedItem.title} in ${format.toUpperCase()} format`)
        
        // Simulate download - in production, you would make an API call here
        // Example: window.open(`/api/download/${selectedItem.id}?format=${format}`, '_blank')
        
        setError('') // Clear any previous errors
      }
    } catch (error) {
      console.error('Download error:', error)
      setError('Download failed. Please try again.')
    }
    // Modal will be closed by DownloadModal component
  }

  return (
    <div className="purchases">
      <DownloadModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
        item={selectedItem}
        onDownload={handleDownload}
      />
      <NavBar />
      <main className="purchases-main">
        <div className="purchases-container">
          <h1>My Purchases</h1>

          {error && (
            <div className="purchases-error">{error}</div>
          )}

          {purchasedItems.length === 0 ? (
            <div className="purchases-empty">
              <p>You haven't made any purchases yet.</p>
              <a href="#/tracks" className="purchases-browse-btn">Browse Tracks</a>
            </div>
          ) : (
            <div className="purchases-list">
              {purchasedItems.map((item, idx) => (
                <div key={`${item.id}-${item.type}-${idx}`} className="purchases-item">
                  <div className="purchases-item-content">
                    {item.img && (
                      <div className="purchases-item-image">
                        <img src={item.img} alt={item.title} />
                      </div>
                    )}
                    <div className="purchases-item-info">
                      <h3>{item.title || 'Track'}</h3>
                      <p className="purchases-item-by">{item.by || ''}</p>
                      {item.genre && (
                        <span className="purchases-item-genre">{item.genre}</span>
                      )}
                      {item.price && (
                        <span className="purchases-item-price">{item.price}</span>
                      )}
                      {item.purchasedAt && (
                        <p className="purchases-item-date">
                          Purchased: {new Date(item.purchasedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="purchases-item-actions">
                    <button 
                      className="purchases-download-btn"
                      onClick={() => handleDownloadClick(item)}
                      aria-label="Download"
                    >
                      Download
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

export default Purchases

