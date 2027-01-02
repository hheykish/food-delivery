import { useContext } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom'
import './FoodDisplay.css'
import FoodItem from '../FoodItem/FoodItem'
import { StoreContext } from '../../Context/StoreContext'

const HOME_PREVIEW_LIMIT = 8;

const FoodDisplay = ({ category }) => {
  const { food_list } = useContext(StoreContext);

  const filteredItems = food_list.filter(
    (item) => category === "All" || category === item.category
  );

  const visibleItems = category === "All"
    ? filteredItems.slice(0, HOME_PREVIEW_LIMIT)
    : filteredItems;

  return (
    <div className='food-display' id='food-display'>
      <div className='food-display-header'>
        <div>
          <span className='section-eyebrow'>FRESHLY PREPARED</span>
          <h2>{category === "All" ? "Top dishes near you" : `${category} Specials`}</h2>
        </div>
        <div className='food-display-actions'>
          <span className='food-display-count'>
            {filteredItems.length} {filteredItems.length === 1 ? 'dish' : 'dishes'}
          </span>
          <Link to='/menu' className='food-display-view-all'>
            View All <span>&rarr;</span>
          </Link>
        </div>
      </div>

      <div className='food-display-list'>
        {visibleItems.map((item, idx) => (
          <FoodItem
            key={item._id}
            index={idx}
            image={item.image}
            name={item.name}
            desc={item.description}
            price={item.price}
            id={item._id}
          />
        ))}
      </div>

      <div className='food-display-footer'>
        <Link to='/menu' className='food-display-cta'>
          {category === "All" && filteredItems.length > HOME_PREVIEW_LIMIT
            ? `See All ${filteredItems.length} Dishes`
            : 'Explore Full Menu'}
          <span>&rarr;</span>
        </Link>
      </div>
    </div>
  )
}

FoodDisplay.propTypes = {
    category: PropTypes.string,
};

export default FoodDisplay
