import './NavBar.css'
import { useEffect, useRef, useState } from 'react'
import { IconApps, IconSearch, IconMusic, IconRecord, IconWave, IconUser, IconRobot, IconChevronDown, IconCart } from './icons.jsx'
import { auth } from './auth.js'
import { sellerAuth } from './sellers/auth.js'
import { cart } from './cart.js'
import Cart from './Cart.jsx'
import Notification from './Notification.jsx'

function NavBar() {
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState('Tracks')
  const filterRef = useRef(null)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [user, setUser] = useState(auth.getUser())
  const [seller, setSeller] = useState(sellerAuth.getSeller())
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const userMenuRef = useRef(null)
  const [cartCount, setCartCount] = useState(cart.getCount())
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notification, setNotification] = useState(null)

  const filterItems = [
    'All',
    'Tracks',
    'Musicians',
    'Collections',
    'Sound Kits',
  ]

  useEffect(() => {
    // Listen for auth changes
    const handleAuthChange = () => {
      setUser(auth.getUser())
    }
    window.addEventListener('authchange', handleAuthChange)
    
    // Listen for seller auth changes
    const handleSellerAuthChange = () => {
      setSeller(sellerAuth.getSeller())
    }
    window.addEventListener('sellerAuthChange', handleSellerAuthChange)
    
    // Check for logout message from sessionStorage
    const logoutMessage = sessionStorage.getItem('logoutMessage')
    if (logoutMessage) {
      setNotification({ message: logoutMessage, type: 'success' })
      sessionStorage.removeItem('logoutMessage')
      // Clear notification after 3 seconds
      setTimeout(() => setNotification(null), 3000)
    }
    
    return () => {
      window.removeEventListener('authchange', handleAuthChange)
      window.removeEventListener('sellerAuthChange', handleSellerAuthChange)
    }
  }, [])

  useEffect(() => {
    // Listen for cart changes
    const handleCartChange = () => {
      setCartCount(cart.getCount())
    }
    window.addEventListener('cartchange', handleCartChange)
    setCartCount(cart.getCount())
    return () => window.removeEventListener('cartchange', handleCartChange)
  }, [])

  useEffect(() => {
    function onDocClick(e) {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setIsFilterOpen(false)
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false)
      }
    }
    document.addEventListener('click', onDocClick)
    return () => document.removeEventListener('click', onDocClick)
  }, [])

  const handleLogout = () => {
    // Store logout message in sessionStorage to show after redirect
    sessionStorage.setItem('logoutMessage', 'Logout successfully')
    
    // Clear user data
    auth.clearUser()
    
    // Clear cart on logout
    cart.clear()
    
    // Close user menu
    setIsUserMenuOpen(false)
    
    // Redirect immediately
    window.location.hash = '/'
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const query = searchQuery.trim()
    if (query) {
      // Navigate to appropriate page based on filter with search query
      const filterMap = {
        'All': 'tracks',
        'Tracks': 'tracks',
        'Musicians': 'musicians',
        'Collections': 'collections',
        'Sound Kits': 'soundkits'
      }
      const page = filterMap[activeFilter] || 'tracks'
      window.location.hash = `/${page}?search=${encodeURIComponent(query)}`
    } else {
      // If no search query, just navigate to the page without search
      const filterMap = {
        'All': 'tracks',
        'Tracks': 'tracks',
        'Musicians': 'musicians',
        'Collections': 'collections',
        'Sound Kits': 'soundkits'
      }
      const page = filterMap[activeFilter] || 'tracks'
      window.location.hash = `/${page}`
    }
  }


  // Sync search query with URL when navigating
  useEffect(() => {
    const syncSearchFromURL = () => {
      const hash = window.location.hash
      const parts = hash.split('?')
      if (parts.length > 1) {
        const urlParams = new URLSearchParams(parts[1])
        const search = urlParams.get('search')
        if (search) {
          setSearchQuery(decodeURIComponent(search))
        } else {
          // Clear search if URL doesn't have search param
          setSearchQuery('')
        }
      } else {
        // Clear search if URL doesn't have query string
        setSearchQuery('')
      }
    }
    
    syncSearchFromURL()
    
    const handleHashChange = () => {
      syncSearchFromURL()
    }
    window.addEventListener('hashchange', handleHashChange)
    
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 4)
    }
    function onResize() {
      if (window.innerWidth > 900) setIsMobileOpen(false)
    }
    onScroll()
    window.addEventListener('scroll', onScroll)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <>
      {notification && notification.message && (
        <Notification
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}
      <header className={`bs-nav${scrolled ? ' bs-nav--scrolled' : ''}`}>
        <div className="bs-nav__inner">
        <div className="bs-row bs-row--top">
          <div className="bs-nav__left">
            <button
              className="bs-nav__apps"
              aria-label="Open menu"
              aria-controls="mobile-menu"
              aria-expanded={isMobileOpen}
              onClick={() => setIsMobileOpen((v) => !v)}
            >
              <IconApps />
            </button>
        <a href="#/" className="bs-nav__brand">
          <span className="bs-logo">B</span>
          <span className="bs-brand-text">BEAT</span>
        </a>
        <nav className="bs-nav__links">
               <a href="#" className="bs-link">Feed</a>
        </nav>
          </div>

          <div className="bs-nav__center">
            <form className="bs-search" onSubmit={handleSearch}>
              <button 
                type="submit"
                className="bs-icon bs-search__icon"
                aria-label="Search"
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <IconSearch />
              </button>
              <input
                className="bs-search__input"
                type="text"
                placeholder="Try searching Trap or Sad or Juice Wrld..."
                aria-label="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleSearch(e)
                  }
                }}
              />
              <div className="bs-filter" ref={filterRef}>
                <button
                  type="button"
                  className="bs-search__filter"
                  aria-expanded={isFilterOpen}
                  aria-haspopup="listbox"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setIsFilterOpen((v) => !v)
                  }}
                >
                  {activeFilter} <IconChevronDown />
                </button>
                {isFilterOpen && (
                  <ul className="bs-menu" role="listbox" aria-label="Search category">
                    {filterItems.map((item) => {
                      const filterMap = {
                        'All': 'tracks',
                        'Tracks': 'tracks',
                        'Musicians': 'musicians',
                        'Collections': 'collections',
                        'Sound Kits': 'soundkits'
                      }
                      const page = filterMap[item] || 'tracks'
                      
                      return (
                        <li key={item}>
                          <button
                            type="button"
                            className={`bs-menu__item${activeFilter === item ? ' is-active' : ''}`}
                            role="option"
                            aria-selected={activeFilter === item}
                            onClick={() => {
                              setActiveFilter(item)
                              setIsFilterOpen(false)
                              // Navigate to the corresponding page
                              window.location.hash = `/${page}`
                              // Clear search when navigating via filter
                              setSearchQuery('')
                            }}
                          >
                            {item}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            </form>
          </div>

          <div className="bs-nav__right">
            {seller ? (
              <>
                <div className="bs-user-menu" ref={userMenuRef}>
                  <button
                    className="bs-user-name-btn"
                    onClick={() => setIsUserMenuOpen((v) => !v)}
                    aria-expanded={isUserMenuOpen}
                    aria-haspopup="menu"
                  >
                    <span className="bs-user-name">{seller.name || seller.email}</span>
                    <IconChevronDown size={14} />
                  </button>
                  {isUserMenuOpen && (
                    <ul className="bs-user-menu__dropdown" role="menu" aria-label="Seller menu">
                      <li role="none">
                        <a href="#/sellers/profile" className="bs-menu__item" onClick={(e) => { e.preventDefault(); window.location.hash = '/sellers/profile'; setIsUserMenuOpen(false) }}>
                          Profile
                        </a>
                      </li>
                      <li role="none">
                        <a href="#/sellers/dashboard" className="bs-menu__item" onClick={(e) => { e.preventDefault(); window.location.hash = '/sellers/dashboard'; setIsUserMenuOpen(false) }}>
                          Dashboard
                        </a>
                      </li>
                      <li role="separator" className="bs-menu__divider"></li>
                      <li role="none">
                        <button className="bs-menu__item" onClick={() => { 
                          sellerAuth.clearSeller()
                          window.location.hash = '/'
                          setIsUserMenuOpen(false)
                        }}>
                          Logout
                        </button>
                      </li>
                    </ul>
                  )}
                </div>
              </>
            ) : user ? (
              <>
                <div className="bs-user-menu" ref={userMenuRef}>
                  <button
                    className="bs-user-name-btn"
                    onClick={() => setIsUserMenuOpen((v) => !v)}
                    aria-expanded={isUserMenuOpen}
                    aria-haspopup="menu"
                  >
                    <span className="bs-user-name">{user.name || user.email}</span>
                    <IconChevronDown size={14} />
                  </button>
                  {isUserMenuOpen && (
                    <ul className="bs-user-menu__dropdown" role="menu" aria-label="User menu">
                      <li role="none">
                        <a href="#/profile" className="bs-menu__item" onClick={(e) => { e.preventDefault(); window.location.hash = '/profile'; setIsUserMenuOpen(false) }}>
                          Profile
                        </a>
                      </li>
                      <li role="none">
                        <a href="#/settings" className="bs-menu__item" onClick={(e) => { e.preventDefault(); window.location.hash = '/settings'; setIsUserMenuOpen(false) }}>
                          Settings
                        </a>
                      </li>
                      <li role="none">
                        <button className="bs-menu__item" onClick={() => { setIsCartOpen(true); setIsUserMenuOpen(false) }}>
                          Cart
                        </button>
                      </li>
                      <li role="none">
                        <a href="#/my-order" className="bs-menu__item" onClick={(e) => { e.preventDefault(); window.location.hash = '/my-order'; setIsUserMenuOpen(false) }}>
                          My Order
                        </a>
                      </li>
                      <li role="none">
                        <a href="#/purchases" className="bs-menu__item" onClick={(e) => { e.preventDefault(); window.location.hash = '/purchases'; setIsUserMenuOpen(false) }}>
                          Purchases
                        </a>
                      </li>
                      <li role="none">
                        <a href="#/payment-history" className="bs-menu__item" onClick={(e) => { e.preventDefault(); window.location.hash = '/payment-history'; setIsUserMenuOpen(false) }}>
                          Payment History
                        </a>
                      </li>
                      <li role="none">
                        <a href="#/favorites" className="bs-menu__item" onClick={(e) => { e.preventDefault(); window.location.hash = '/favorites'; setIsUserMenuOpen(false) }}>
                          My Favorites
                        </a>
                      </li>
                      <li role="separator" className="bs-menu__divider"></li>
                      <li role="none">
                        <button className="bs-menu__item" onClick={() => { handleLogout(); setIsUserMenuOpen(false) }}>
                          Logout
                        </button>
                      </li>
                    </ul>
                  )}
                </div>
                <button 
                  className="bs-icon-btn bs-cart-btn" 
                  aria-label="Cart"
                  onClick={() => setIsCartOpen(true)}
                >
                  <IconCart />
                  {cartCount > 0 && <span className="bs-cart-badge">{cartCount}</span>}
                </button>
              </>
            ) : (
              <>
                <a href="#/signup" className="bs-auth" onClick={(e) => { e.preventDefault(); window.location.hash = '/signup' }}>Sign up</a>
                <span className="bs-divider" aria-hidden="true">|</span>
                <a href="#/login" className="bs-auth" onClick={(e) => { e.preventDefault(); window.location.hash = '/login' }}>Sign in</a>
                <a href="#/sellers/signup" className="bs-cta" onClick={(e) => { e.preventDefault(); window.location.hash = '/sellers/signup' }}>Start Selling <span className="bs-rocket">🚀</span></a>
                <button className="bs-icon-btn" aria-label="More"><IconChevronDown /></button>
              </>
            )}
          </div>
        </div>

        <div className="bs-row bs-row--sub">
          <div className="bs-subnav">
            <a className="bs-subnav__link" href="#/tracks"><IconMusic /> Tracks</a>
            <a className="bs-subnav__link" href="#/collections"><IconRecord /> Collections</a>
            <a className="bs-subnav__link" href="#/soundkits"><IconWave /> Sound Kits</a>
            <a className="bs-subnav__link" href="#/musicians"><IconUser /> Musicians</a>
            <a className="bs-subnav__link" href="#/aimodels"><IconRobot /> AI Models</a>
          </div>
        </div>
      </div>
      {isMobileOpen && (
        <div className="bs-mobile" id="mobile-menu" role="dialog" aria-modal="true">
          <div className="bs-mobile__overlay" onClick={() => setIsMobileOpen(false)} />
          <nav className="bs-mobile__panel">
            <a className="bs-mobile__brand" href="#/" onClick={(e) => { e.preventDefault(); window.location.hash = '/'; setIsMobileOpen(false) }}>BEATSTARS</a>
            <a className="bs-mobile__link" href="#/tracks" onClick={(e) => { e.preventDefault(); window.location.hash = '/tracks'; setIsMobileOpen(false) }}>Tracks</a>
            <a className="bs-mobile__link" href="#/collections" onClick={(e) => { e.preventDefault(); window.location.hash = '/collections'; setIsMobileOpen(false) }}>Collections</a>
            <a className="bs-mobile__link" href="#/soundkits" onClick={(e) => { e.preventDefault(); window.location.hash = '/soundkits'; setIsMobileOpen(false) }}>Sound Kits</a>
            <a className="bs-mobile__link" href="#/musicians" onClick={(e) => { e.preventDefault(); window.location.hash = '/musicians'; setIsMobileOpen(false) }}>Musicians</a>
            <a className="bs-mobile__link" href="#/aimodels" onClick={(e) => { e.preventDefault(); window.location.hash = '/aimodels'; setIsMobileOpen(false) }}>AI Models</a>
            <div className="bs-mobile__auth">
              {seller ? (
                <>
                  <span className="bs-user-name">{seller.name || seller.email}</span>
                  <a href="#/sellers/profile" className="bs-auth" onClick={(e) => { e.preventDefault(); window.location.hash = '/sellers/profile'; setIsMobileOpen(false) }}>Profile</a>
                  <a href="#/sellers/dashboard" className="bs-auth" onClick={(e) => { e.preventDefault(); window.location.hash = '/sellers/dashboard'; setIsMobileOpen(false) }}>Dashboard</a>
                  <button className="bs-auth" onClick={() => { 
                    sellerAuth.clearSeller()
                    window.location.hash = '/'
                    setIsMobileOpen(false)
                  }}>Logout</button>
                </>
              ) : user ? (
                <>
                  <span className="bs-user-name">{user.name || user.email}</span>
                  <button className="bs-auth" onClick={() => { handleLogout(); setIsMobileOpen(false) }}>Logout</button>
                </>
              ) : (
                <>
                  <a href="#/signup" className="bs-auth" onClick={(e) => { e.preventDefault(); window.location.hash = '/signup'; setIsMobileOpen(false) }}>Sign up</a>
                  <a href="#/login" className="bs-auth" onClick={(e) => { e.preventDefault(); window.location.hash = '/login'; setIsMobileOpen(false) }}>Sign in</a>
                  <a href="#/sellers/signup" className="bs-cta" onClick={(e) => { e.preventDefault(); window.location.hash = '/sellers/signup'; setIsMobileOpen(false) }}>Start Selling <span className="bs-rocket">🚀</span></a>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
      {user && <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />}
    </header>
    </>
  )
}

export default NavBar


