// Simple cart state management
const cart = {
  items: [],
  
  getItems() {
    try {
      const stored = localStorage.getItem('beatstars_cart')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  },
  
  saveItems() {
    try {
      localStorage.setItem('beatstars_cart', JSON.stringify(this.items))
      window.dispatchEvent(new Event('cartchange'))
    } catch (e) {
      console.error('Failed to save cart:', e)
    }
  },
  
  addItem(item) {
    const existing = this.items.find(i => 
      i.id === item.id && i.type === item.type
    )
    
    if (existing) {
      // Item already in cart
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
  
  getTotal() {
    return this.items.reduce((sum, item) => sum + (item.priceNum || 0), 0)
  },
  
  getCount() {
    return this.items.length
  },
  
  isInCart(itemId, itemType) {
    return this.items.some(i => i.id === itemId && i.type === itemType)
  },
  
  init() {
    this.items = this.getItems()
  }
}

// Initialize cart on load
cart.init()

export { cart }

