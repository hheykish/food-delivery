import { useContext } from 'react';
import PropTypes from 'prop-types';
import './FoodItem.css'
import { assets } from '../../assets/assets'
import { StoreContext } from '../../Context/StoreContext';

const FoodItem = ({ image, name, price, desc, id, index = 0 }) => {
    const { cartItems, addToCart, removeFromCart, url } = useContext(StoreContext);

    return (
        <div
            className='food-item'
            style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
        >
            <div className='food-item-img-container'>
                <img className='food-item-image' src={url + "/images/" + image} alt={name} loading="lazy" />
                <span className='food-item-eta'>25–30 min</span>
                {!cartItems?.[id] ? (
                    <button
                        type='button'
                        className='food-add-btn'
                        onClick={() => addToCart(id)}
                        aria-label={`Add ${name} to cart`}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden='true'>
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        Add
                    </button>
                ) : (
                    <div className="food-item-counter">
                        <button type='button' onClick={() => removeFromCart(id)} aria-label={`Remove one ${name}`}>
                            <img src={assets.remove_icon_red} alt="" aria-hidden='true' />
                        </button>
                        <p aria-label={`Quantity: ${cartItems[id]}`}>{cartItems[id]}</p>
                        <button type='button' onClick={() => addToCart(id)} aria-label={`Add one more ${name}`}>
                            <img src={assets.add_icon_green} alt="" aria-hidden='true' />
                        </button>
                    </div>
                )}
            </div>
            <div className="food-item-info">
                <div className="food-item-name-rating">
                    <p title={name}>{name}</p>
                    <img src={assets.rating_starts} alt="Rating" />
                </div>
                <p className="food-item-desc">{desc}</p>
                <div className="food-item-footer">
                    <p className="food-item-price">₹{price}</p>
                    <span className="food-item-tag">Freshly made</span>
                </div>
            </div>
        </div>
    )
}

FoodItem.propTypes = {
    image: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    name: PropTypes.string,
    price: PropTypes.number,
    desc: PropTypes.string,
    id: PropTypes.string,
    index: PropTypes.number,
};

export default FoodItem
