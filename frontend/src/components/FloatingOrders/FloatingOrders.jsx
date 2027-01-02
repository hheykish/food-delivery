import { useContext } from 'react';
import PropTypes from 'prop-types';
import './FloatingOrders.css'
import { useLocation, useNavigate } from 'react-router-dom'
import { StoreContext } from '../../Context/StoreContext'

// Always-on-screen shortcut to My Orders (like the track-order pill on
// Swiggy/Zomato). Hidden on the My Orders page itself.
const FloatingOrders = ({ setShowLogin }) => {
  const { token } = useContext(StoreContext)
  const navigate = useNavigate()
  const location = useLocation()

  if (location.pathname === '/myorders') return null

  const onClick = () => {
    if (token) navigate('/myorders')
    else setShowLogin(true)
  }

  return (
    <button type='button' className='floating-orders' onClick={onClick} aria-label='View my orders'>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden='true'>
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
      <span>My Orders</span>
    </button>
  )
}

FloatingOrders.propTypes = {
    setShowLogin: PropTypes.func,
};

export default FloatingOrders
