import { useContext } from 'react';
import PropTypes from 'prop-types';
import './FeatureShowcase.css'
import { Link } from 'react-router-dom'
import { StoreContext } from '../../Context/StoreContext'

// Layout adapted from the reference component: pill header, 2x2 feature
// cards left, full-bleed illustrated centerpiece, menu highlights right.
const Icon = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden='true'>{children}</svg>
)

const FEATURES = [
  {
    title: <>30-Min<br />Express</>,
    desc: "Hot and fresh, delivered fast straight to your doorstep.",
    icon: <Icon><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5" /><path d="M9 2h6" /></Icon>,
  },
  {
    title: <>Freshly<br />Cooked</>,
    desc: "Every order is made to order in our kitchens, never pre-packed.",
    icon: <Icon><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" /></Icon>,
  },
  {
    title: <>Hygiene<br />First</>,
    desc: "Sealed, sanitised packing and quality checks on every order.",
    icon: <Icon><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></Icon>,
  },
  {
    title: <>Made With<br />Love</>,
    desc: "Honest ingredients and full flavour — no shortcuts, ever.",
    icon: <Icon><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></Icon>,
  },
]

const FeatureShowcase = () => {
  const { food_list, url } = useContext(StoreContext)
  const foods = food_list || []
  // API foods carry a bare filename; bundled fallback assets are already URLs
  const imgSrc = (image) =>
    typeof image === 'string' && !image.startsWith('/') && !image.startsWith('http') && !image.startsWith('data:')
      ? `${url}/images/${image}`
      : image

  // one highlight per category first (curated feel), then fill up to 3
  const highlights = []
  for (const food of foods) {
    if (!highlights.some((h) => h.category === food.category)) highlights.push(food)
    if (highlights.length === 3) break
  }
  for (const food of foods) {
    if (highlights.length === 3) break
    if (!highlights.includes(food)) highlights.push(food)
  }

  // centerpiece uses the site's original hero banner image
  const centerImage = '/header_img.jpg'

  return (
    <section className='feature-showcase' aria-label='Why order from EatSure'>
      <div className='feature-showcase-header'>
        <span className='feature-showcase-eyebrow'>Why EatSure</span>
        <h2>Made fresh, delivered the EatSure way</h2>
      </div>
      <div className='feature-showcase-pill'>
        <span>Made Fresh Every Day</span>
        <Link to='/menu'>See All Menu</Link>
      </div>

      <div className='feature-showcase-grid'>
        <div className='feature-showcase-left'>
          {FEATURES.map((f, i) => (
            <div key={i} className='feature-card-sm'>
              <span className='feature-card-sm-icon'>{f.icon}</span>
              <div>
                <h4>{f.title}</h4>
                <p>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className='feature-showcase-center'>
          <img src={centerImage} alt="Freshly prepared EatSure dish" loading='lazy' />
        </div>

        <div className='feature-showcase-right'>
          {highlights.map((food) => (
            <Link key={food._id} to='/menu' className='feature-highlight'>
              <span className='feature-highlight-thumb'>
                <img src={imgSrc(food.image)} alt={food.name} loading='lazy' />
              </span>
              <span className='feature-highlight-text'>
                <span className='feature-highlight-name'>{food.name}</span>
                <span className='feature-highlight-meta'>
                  <span className='feature-highlight-cat'>{food.category}</span>
                  <span className='feature-highlight-price'>₹{food.price}</span>
                </span>
              </span>
              <span className='feature-highlight-arrow' aria-hidden='true'>→</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

Icon.propTypes = {
    children: PropTypes.node,
};

export default FeatureShowcase
