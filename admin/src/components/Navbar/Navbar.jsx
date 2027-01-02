import './Navbar.css'
import { assets } from '../../assets/assets'

const Navbar = () => {
  return (
    <div className='navbar'>
      <div className='logo-wrap'>
        <span className='logo'>EatSure</span>
        <span className='logo-sub'>Admin Panel</span>
      </div>
      <div className='navbar-right'>
        <img className='profile' src={assets.profile_image} alt="Admin profile" />
        <button type='button' className='logout-btn' onClick={() => { localStorage.removeItem('adminToken'); window.location.reload() }}>Logout</button>
      </div>
    </div>
  )
}

export default Navbar
