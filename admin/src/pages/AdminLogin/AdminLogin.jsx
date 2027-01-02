import { useState } from 'react';
import PropTypes from 'prop-types';
import './AdminLogin.css'
import axios from 'axios'
import { url } from '../../assets/assets'

const AdminLogin = ({ onSuccess }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const r = await axios.post(`${url}/api/admin/login`, { email, password })
      if (r.data.success && r.data.token) {
        localStorage.setItem('adminToken', r.data.token)
        onSuccess()
      } else {
        setError(r.data.message || 'Invalid credentials')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className='admin-login'>
      <form className='admin-login-card' onSubmit={onSubmit}>
        <p className='admin-login-logo'>EatSure</p>
        <p className='admin-login-sub'>Admin Panel — sign in to continue</p>
        <label htmlFor="admin-email">Email</label>
        <input id="admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        <label htmlFor="admin-password">Password</label>
        <input id="admin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        {error && <p className='admin-login-error' role='alert'>{error}</p>}
        <button type='submit' disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button>
      </form>
    </div>
  )
}

AdminLogin.propTypes = {
    onSuccess: PropTypes.func,
};

export default AdminLogin
