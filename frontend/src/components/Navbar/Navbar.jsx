import { useContext, useState } from 'react';
import PropTypes from 'prop-types';
import './Navbar.css'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { StoreContext } from '../../Context/StoreContext'
import axios from 'axios'

const Navbar = ({ setShowLogin }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartItems, token, setToken, setChatOpen, chatUnread, url } = useContext(StoreContext);
  const navigate = useNavigate();
  const location = useLocation();

  const totalItems = Object.values(cartItems || {}).reduce((sum, qty) => sum + (qty > 0 ? qty : 0), 0);

  const logout = async () => {
    try { await axios.post(url + "/api/user/logout", {}, { headers: { token } }); } catch { /* local logout proceeds anyway */ }
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    setToken("");
    setMobileOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className='navbar'>
      <Link to='/' className='navbar-brand' onClick={() => setMobileOpen(false)}>
        <span className='logo'>EatSure<span className='logo-dot'>.</span></span>
      </Link>

      <nav className={`navbar-menu ${mobileOpen ? 'is-open' : ''}`}>
        <Link to="/" onClick={() => setMobileOpen(false)} className={isActive('/') ? 'active' : ''}>Home</Link>
        <Link to="/menu" onClick={() => setMobileOpen(false)} className={isActive('/menu') ? 'active' : ''}>Menu</Link>
        <Link to="/gallery" onClick={() => setMobileOpen(false)} className={isActive('/gallery') ? 'active' : ''}>Gallery</Link>
        <Link to="/about" onClick={() => setMobileOpen(false)} className={isActive('/about') ? 'active' : ''}>About Us</Link>
        <Link to="/contact" onClick={() => setMobileOpen(false)} className={isActive('/contact') ? 'active' : ''}>Contact</Link>
      </nav>

      <div className="navbar-right">
        <button
          type='button'
          className='nav-icon-btn'
          aria-label='Search menu'
          onClick={() => navigate('/menu')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>

        <Link to='/cart' className='nav-icon-btn navbar-cart-btn' aria-label='Shopping cart'>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
          {totalItems > 0 && <span className='cart-badge'>{totalItems}</span>}
        </Link>

        {!token ? (
          <button type='button' className='nav-signin-btn' onClick={() => setShowLogin(true)}>
            Sign In
          </button>
        ) : (
          <div className='navbar-profile'>
            <button type='button' className='nav-icon-btn nav-profile-btn' aria-label='Account menu'>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
            <ul className='navbar-profile-dropdown'>
              <li onClick={() => setChatOpen(true)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span>Chat with us{chatUnread > 0 ? ` (${chatUnread})` : ''}</span>
              </li>
              <li onClick={() => navigate('/myorders')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                </svg>
                <span>My Orders</span>
              </li>
              <hr />
              <li onClick={logout}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span>Logout</span>
              </li>
            </ul>
          </div>
        )}

        <button
          type='button'
          className='nav-icon-btn nav-mobile-toggle'
          aria-label='Toggle navigation'
          onClick={() => setMobileOpen(prev => !prev)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {mobileOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>
    </header>
  )
}

Navbar.propTypes = {
    setShowLogin: PropTypes.func,
};

export default Navbar
