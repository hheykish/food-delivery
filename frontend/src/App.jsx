import { Component, Suspense, lazy, useState } from 'react';
import PropTypes from 'prop-types';
import Home from './pages/Home/Home'
import Footer from './components/Footer/Footer'
import Navbar from './components/Navbar/Navbar'
import { Route, Routes } from 'react-router-dom'
import LoginPopup from './components/LoginPopup/LoginPopup'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ChatWidget from './components/ChatWidget/ChatWidget'
import FloatingOrders from './components/FloatingOrders/FloatingOrders'
import LiveAnimation from './components/LiveAnimation/LiveAnimation'
import { PrivacyPolicy, TermsOfService } from './pages/Legal/Legal'

// Route-level code splitting: below-the-fold pages load on demand.
const Menu = lazy(() => import('./pages/Menu/Menu'))
const Contact = lazy(() => import('./pages/Contact/Contact'))
const About = lazy(() => import('./pages/About/About'))
const Cart = lazy(() => import('./pages/Cart/Cart'))
const PlaceOrder = lazy(() => import('./pages/PlaceOrder/PlaceOrder'))
const MyOrders = lazy(() => import('./pages/MyOrders/MyOrders'))
const TrackOrder = lazy(() => import('./pages/TrackOrder/TrackOrder'))
const Gallery = lazy(() => import('./pages/Gallery/Gallery'))
const Verify = lazy(() => import('./pages/Verify/Verify'))
const NotFound = lazy(() => import('./pages/NotFound/NotFound'))

// Catches render errors (e.g. stale cached modules after an update) and
// offers a one-click reload instead of leaving a blank page.
class ErrorBoundary extends Component {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(error) { console.error('Render error:', error) }
  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div style={{ padding: '72px 20px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--ink)', fontSize: 24, fontWeight: 700 }}>Something went wrong</h2>
        <p style={{ color: 'var(--muted)', marginTop: 10 }}>The page hit an error — usually a stale cache after an update. Reloading fixes it.</p>
        <button
          type='button'
          onClick={() => window.location.reload()}
          style={{ marginTop: 22, padding: '12px 26px', borderRadius: 999, border: 'none', background: 'var(--brand)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
        >
          Reload Page
        </button>
      </div>
    )
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node,
}

const RouteFallback = () => <TimeoutFallback />

const TimeoutFallback = () => (
  <div style={{ padding: '72px 0', textAlign: 'center', color: 'var(--muted)' }}>Loading…</div>
)

const App = () => {

  const [showLogin, setShowLogin] = useState(false);

  return (
    <>
    <ToastContainer/>
    {showLogin?<LoginPopup setShowLogin={setShowLogin}/>:<></>}
      <div className='app'>
        <Navbar setShowLogin={setShowLogin}/>
        <ErrorBoundary>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path='/' element={<Home />}/>
            <Route path='/menu' element={<Menu />}/>
            <Route path='/contact' element={<Contact />}/>
            <Route path='/about' element={<About />}/>
            <Route path='/cart' element={<Cart />}/>
            <Route path='/order' element={<PlaceOrder />}/>
            <Route path='/myorders' element={<MyOrders />}/>
            <Route path='/track' element={<TrackOrder />}/>
            <Route path='/gallery' element={<Gallery />}/>
            <Route path='/verify' element={<Verify />}/>
            <Route path='/privacy' element={<PrivacyPolicy />}/>
            <Route path='/terms' element={<TermsOfService />}/>
            <Route path='*' element={<NotFound />}/>
          </Routes>
        </Suspense>
        </ErrorBoundary>
      </div>
      <LiveAnimation />
      <Footer />
      <ChatWidget />
      <FloatingOrders setShowLogin={setShowLogin}/>
    </>
  )
}

export default App
