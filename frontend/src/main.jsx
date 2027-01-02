import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './responsive.css'
import { BrowserRouter } from 'react-router-dom'
import StoreContextProvider from './Context/StoreContext'
import axios from 'axios'

// Transparent access-token refresh: when the API reports TOKEN_EXPIRED,
// rotate tokens once and retry the original request.
const API_URL = 'http://localhost:4000'
axios.interceptors.response.use(async (res) => {
  const cfg = res.config
  if (res?.data?.code === 'TOKEN_EXPIRED' && !cfg._retry && !cfg.url?.includes('/api/user/refresh')) {
    const refreshToken = localStorage.getItem('refreshToken')
    if (!refreshToken) return res
    cfg._retry = true
    try {
      const r = await axios.post(API_URL + '/api/user/refresh', { refreshToken })
      if (r.data.success && r.data.token) {
        localStorage.setItem('token', r.data.token)
        if (r.data.refreshToken) localStorage.setItem('refreshToken', r.data.refreshToken)
        window.dispatchEvent(new Event('token-refreshed'))
        cfg.headers = { ...(cfg.headers || {}), token: r.data.token }
        return axios(cfg)
      }
    } catch { /* fall through with the original expired response */ }
  }
  return res
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <StoreContextProvider>
      <App />
    </StoreContextProvider>
  </BrowserRouter>,
)
