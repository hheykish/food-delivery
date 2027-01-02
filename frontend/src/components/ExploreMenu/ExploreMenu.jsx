import { useContext } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom'
import './ExploreMenu.css'
import { StoreContext } from '../../Context/StoreContext'

const ExploreMenu = ({ category, setCategory }) => {
  const { menu_list } = useContext(StoreContext);

  return (
    <div className='explore-menu' id='explore-menu'>
      <div className='explore-menu-header'>
        <div>
          <span className='section-eyebrow'>CURATED CATEGORIES</span>
          <h1>Explore our menu</h1>
          <p className='explore-menu-text'>
            Choose from a diverse menu featuring a delectable array of dishes crafted to satisfy every craving.
          </p>
        </div>
        <div className='explore-menu-actions'>
          {category !== "All" && (
            <button
              type='button'
              className='explore-menu-reset'
              onClick={() => setCategory("All")}
            >
              Show All &times;
            </button>
          )}
          <Link to='/menu' className='explore-menu-view-all'>
            <span className='explore-menu-view-all-label'>Explore All Menu</span>
            <span className='explore-menu-view-all-arrow' aria-hidden='true'>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="12" x2="20" y2="12" />
                <polyline points="13 5 20 12 13 19" />
              </svg>
            </span>
          </Link>
        </div>
      </div>

      <div className="explore-menu-list">
        {menu_list.map((item, index) => {
          const isActive = category === item.menu_name;
          return (
            <div
              onClick={() => setCategory(prev => prev === item.menu_name ? "All" : item.menu_name)}
              key={index}
              className={`explore-menu-list-item ${isActive ? "is-active" : ""}`}
            >
              <div className='explore-menu-img-wrap'>
                <img src={item.menu_image} className={isActive ? "active" : ""} alt={item.menu_name} />
              </div>
              <p>{item.menu_name}</p>
            </div>
          )
        })}
      </div>
      <hr />
    </div>
  )
}

ExploreMenu.propTypes = {
    category: PropTypes.string,
    setCategory: PropTypes.func,
};

export default ExploreMenu
