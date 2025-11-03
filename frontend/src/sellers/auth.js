// Seller auth state management using localStorage
export const sellerAuth = {
  getSeller: () => {
    const sellerStr = localStorage.getItem('seller');
    return sellerStr ? JSON.parse(sellerStr) : null;
  },
  
  setSeller: (seller) => {
    localStorage.setItem('seller', JSON.stringify(seller));
    window.dispatchEvent(new Event('sellerAuthChange'));
  },
  
  clearSeller: () => {
    localStorage.removeItem('seller');
    window.dispatchEvent(new Event('sellerAuthChange'));
  },
  
  isAuthenticated: () => {
    return !!localStorage.getItem('seller');
  }
};

