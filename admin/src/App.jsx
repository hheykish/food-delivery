import { Component, useState } from 'react';
import PropTypes from 'prop-types';
import Navbar from './components/Navbar/Navbar'
import Sidebar from './components/Sidebar/Sidebar'
import { Route, Routes } from 'react-router-dom'
import Add from './pages/Add/Add'
import List from './pages/List/List'
import Orders from './pages/Orders/Orders'
import Chats from './pages/Chats/Chats'
import Gallery from './pages/Gallery/Gallery'
import AdminLogin from './pages/AdminLogin/AdminLogin'
import Coupons from './pages/Coupons/Coupons'
import AdminNotify from './components/AdminNotify/AdminNotify'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Catches render errors so one bad record can't blank the whole panel.
class ErrorBoundary extends Component {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(error) { console.error('Render error:', error) }
  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div style={{ padding: '40px 24px' }}>
        <h3>Something went wrong on this page</h3>
        <p style={{ color: '#676d7c', marginTop: 8 }}>Try reloading — if it persists, note the page name and data shown.</p>
        <button type='button' onClick={() => window.location.reload()} style={{ marginTop: 16, padding: '10px 20px', borderRadius: 10, border: 'none', background: '#FF4C24', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Reload Page</button>
      </div>
    )
  }
}
ErrorBoundary.propTypes = { children: PropTypes.node }

const App = () => {
  const [authed, setAuthed] = useState(() => !!localStorage.getItem('adminToken'))

  if (!authed) {
    return (
      <>
        <ToastContainer />
        <AdminLogin onSuccess={() => setAuthed(true)} />
      </>
    )
  }

  return (
    <div className='app'>
      <ToastContainer/>
      <AdminNotify/>
      <Navbar/>
      <hr />
      <div className="app-content">
        <Sidebar/>
        <ErrorBoundary>
        <Routes>
          <Route path="/add" element={<Add/>}/>
          <Route path="/list" element={<List/>}/>
          <Route path="/orders" element={<Orders/>}/>
          <Route path="/chats" element={<Chats/>}/>
          <Route path="/gallery" element={<Gallery/>}/>
          <Route path="/coupons" element={<Coupons/>}/>
        </Routes>
        </ErrorBoundary>
      </div>
    </div>
  )
}

export default App
