// Simple purchases state management (items user has purchased)
const purchases = {
  items: [],
  
  getItems() {
    try {
      const stored = localStorage.getItem('beatstars_purchases')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  },
  
  saveItems() {
    try {
      localStorage.setItem('beatstars_purchases', JSON.stringify(this.items))
      window.dispatchEvent(new Event('purchaseschange'))
    } catch (e) {
      console.error('Failed to save purchases:', e)
    }
  },
  
  addItems(items) {
    // Add multiple items (from a purchase)
    items.forEach(item => {
      const existing = this.items.find(i => 
        i.id === item.id && i.type === item.type
      )
      
      if (!existing) {
        this.items.push({
          ...item,
          purchasedAt: new Date().toISOString()
        })
      }
    })
    this.saveItems()
  },
  
  addItem(item) {
    const existing = this.items.find(i => 
      i.id === item.id && i.type === item.type
    )
    
    if (!existing) {
      this.items.push({
        ...item,
        purchasedAt: new Date().toISOString()
      })
      this.saveItems()
      return true
    }
    return false
  },
  
  isPurchased(itemId, itemType) {
    return this.items.some(i => i.id === itemId && i.type === itemType)
  },
  
  init() {
    this.items = this.getItems()
  }
}

// Initialize purchases on load
purchases.init()

export { purchases }

