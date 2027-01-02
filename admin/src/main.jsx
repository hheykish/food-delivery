import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import axios from 'axios'

// Attach the admin JWT to every API call (server-side adminAuth enforces it).
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// An expired/revoked admin token (12h TTL) gets every call 401s and pages
// render blank — clear it and bounce back to the login gate instead.
axios.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('adminToken') && !err.config?.url?.includes('/api/admin/login')) {
      localStorage.removeItem('adminToken')
      window.location.reload()
    }
    return Promise.reject(err)
  }
)

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
    
  
)
