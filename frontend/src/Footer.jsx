import './Footer.css'

function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="lp-footer">
      <div className="lp-container">
        <div className="lp-footer__content">
          <div className="lp-footer__brand">
            <h3 className="lp-footer__logo">Beat</h3>
            <p className="lp-footer__tagline">Your first hit starts here. Discover millions of tracks, sound kits, and services from creators worldwide.</p>
            <div className="lp-footer__social">
              <a 
                href="#" 
                className="lp-footer__social-link"
                aria-label="Facebook"
                onClick={(e) => e.preventDefault()}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
              <a 
                href="#" 
                className="lp-footer__social-link"
                aria-label="Twitter"
                onClick={(e) => e.preventDefault()}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
              <a 
                href="#" 
                className="lp-footer__social-link"
                aria-label="Instagram"
                onClick={(e) => e.preventDefault()}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" stroke="currentColor" strokeWidth="2"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke="currentColor" strokeWidth="2"/>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </a>
              <a 
                href="#" 
                className="lp-footer__social-link"
                aria-label="YouTube"
                onClick={(e) => e.preventDefault()}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </a>
            </div>
          </div>

          <div className="lp-footer__links">
            <div className="lp-footer__column">
              <h4 className="lp-footer__heading">Explore</h4>
              <ul className="lp-footer__list">
                <li>
                  <a 
                    href="#/tracks"
                    className="lp-footer__link"
                    onClick={(e) => {
                      e.preventDefault()
                      window.location.hash = '/tracks'
                    }}
                  >
                    Tracks
                  </a>
                </li>
                <li>
                  <a 
                    href="#/soundkits"
                    className="lp-footer__link"
                    onClick={(e) => {
                      e.preventDefault()
                      window.location.hash = '/soundkits'
                    }}
                  >
                    Sound Kits
                  </a>
                </li>
                <li>
                  <a 
                    href="#/collections"
                    className="lp-footer__link"
                    onClick={(e) => {
                      e.preventDefault()
                      window.location.hash = '/collections'
                    }}
                  >
                    Collections
                  </a>
                </li>
                <li>
                  <a 
                    href="#/musicians"
                    className="lp-footer__link"
                    onClick={(e) => {
                      e.preventDefault()
                      window.location.hash = '/musicians'
                    }}
                  >
                    Hire Musicians
                  </a>
                </li>
              </ul>
            </div>

            <div className="lp-footer__column">
              <h4 className="lp-footer__heading">Account</h4>
              <ul className="lp-footer__list">
                <li>
                  <a 
                    href="#/profile"
                    className="lp-footer__link"
                    onClick={(e) => {
                      e.preventDefault()
                      window.location.hash = '/profile'
                    }}
                  >
                    Profile
                  </a>
                </li>
                <li>
                  <a 
                    href="#/favorites"
                    className="lp-footer__link"
                    onClick={(e) => {
                      e.preventDefault()
                      window.location.hash = '/favorites'
                    }}
                  >
                    Favorites
                  </a>
                </li>
                <li>
                  <a 
                    href="#/my-order"
                    className="lp-footer__link"
                    onClick={(e) => {
                      e.preventDefault()
                      window.location.hash = '/my-order'
                    }}
                  >
                    My Orders
                  </a>
                </li>
                <li>
                  <a 
                    href="#/purchases"
                    className="lp-footer__link"
                    onClick={(e) => {
                      e.preventDefault()
                      window.location.hash = '/purchases'
                    }}
                  >
                    Purchases
                  </a>
                </li>
              </ul>
            </div>

            <div className="lp-footer__column">
              <h4 className="lp-footer__heading">Support</h4>
              <ul className="lp-footer__list">
                <li>
                  <a 
                    href="#"
                    className="lp-footer__link"
                    onClick={(e) => e.preventDefault()}
                  >
                    Help Center
                  </a>
                </li>
                <li>
                  <a 
                    href="#"
                    className="lp-footer__link"
                    onClick={(e) => e.preventDefault()}
                  >
                    Contact Us
                  </a>
                </li>
                <li>
                  <a 
                    href="#"
                    className="lp-footer__link"
                    onClick={(e) => e.preventDefault()}
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a 
                    href="#"
                    className="lp-footer__link"
                    onClick={(e) => e.preventDefault()}
                  >
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>

            <div className="lp-footer__column">
              <h4 className="lp-footer__heading">Resources</h4>
              <ul className="lp-footer__list">
                <li>
                  <a 
                    href="#"
                    className="lp-footer__link"
                    onClick={(e) => e.preventDefault()}
                  >
                    Blog
                  </a>
                </li>
                <li>
                  <a 
                    href="#"
                    className="lp-footer__link"
                    onClick={(e) => e.preventDefault()}
                  >
                    API Docs
                  </a>
                </li>
                <li>
                  <a 
                    href="#"
                    className="lp-footer__link"
                    onClick={(e) => e.preventDefault()}
                  >
                    Community
                  </a>
                </li>
                <li>
                  <a 
                    href="#"
                    className="lp-footer__link"
                    onClick={(e) => e.preventDefault()}
                  >
                    DMCA
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="lp-footer__bottom">
          <p className="lp-footer__copyright">
            © {currentYear} Beat. All rights reserved.
          </p>
          <div className="lp-footer__legal">
            <a 
              href="#"
              className="lp-footer__legal-link"
              onClick={(e) => e.preventDefault()}
            >
              Privacy
            </a>
            <span className="lp-footer__separator">•</span>
            <a 
              href="#"
              className="lp-footer__legal-link"
              onClick={(e) => e.preventDefault()}
            >
              Terms
            </a>
            <span className="lp-footer__separator">•</span>
            <a 
              href="#"
              className="lp-footer__legal-link"
              onClick={(e) => e.preventDefault()}
            >
              Cookies
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer

