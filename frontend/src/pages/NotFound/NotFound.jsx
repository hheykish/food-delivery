import './NotFound.css'
import { Link } from 'react-router-dom'

const NotFound = () => (
  <div className='not-found'>
    <p className='not-found-code'>404</p>
    <h2>Page not found</h2>
    <p className='not-found-text'>The page you’re looking for doesn’t exist or may have moved.</p>
    <div className='not-found-actions'>
      <Link className='not-found-btn' to='/'>Back to Home</Link>
      <Link className='not-found-btn not-found-btn-ghost' to='/menu'>Browse Menu</Link>
    </div>
  </div>
)

export default NotFound
