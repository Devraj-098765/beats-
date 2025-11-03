// Simple favorites state management
const favorites = {
  items: [],
  
  getItems() {
    try {
      const stored = localStorage.getItem('beatstars_favorites')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  },
  
  saveItems() {
    try {
      localStorage.setItem('beatstars_favorites', JSON.stringify(this.items))
      window.dispatchEvent(new Event('favoriteschange'))
    } catch (e) {
      console.error('Failed to save favorites:', e)
    }
  },
  
  addItem(item) {
    const existing = this.items.find(i => 
      i.id === item.id && i.type === item.type
    )
    
    if (existing) {
      // Item already in favorites
      return false
    }
    
    this.items.push(item)
    this.saveItems()
    return true
  },
  
  removeItem(itemId, itemType) {
    this.items = this.items.filter(
      i => !(i.id === itemId && i.type === itemType)
    )
    this.saveItems()
  },
  
  clear() {
    this.items = []
    this.saveItems()
  },
  
  isFavorite(itemId, itemType) {
    return this.items.some(i => i.id === itemId && i.type === itemType)
  },
  
  init() {
    this.items = this.getItems()
  }
}

// Initialize favorites on load
favorites.init()

export { favorites }

