import  './Sidebar.css'
import { assets } from '../../assets/assets'
import { NavLink } from 'react-router-dom'

const Sidebar = () => {
  return (
    <div className='sidebar'>
      <div className="sidebar-options">
        <NavLink to='/add' className="sidebar-option">
            <img src={assets.add_icon} alt="" />
            <p>Add Items</p>
        </NavLink>
        <NavLink to='/list' className="sidebar-option">
            <img src={assets.order_icon} alt="" />
            <p>List Items</p>
        </NavLink>
        <NavLink to='/orders' className="sidebar-option">
            <img src={assets.order_icon} alt="" />
            <p>Orders</p>
        </NavLink>
        <NavLink to='/gallery' className="sidebar-option">
            <img src={assets.add_icon} alt="" />
            <p>Gallery Photos</p>
        </NavLink>
        <NavLink to='/coupons' className="sidebar-option">
            <img src={assets.add_icon} alt="" />
            <p>Coupons</p>
        </NavLink>
        <NavLink to='/chats' className="sidebar-option">
            <img src={assets.order_icon} alt="" />
            <p>Support Chats</p>
        </NavLink>
      </div>
    </div>
  )
}

export default Sidebar
