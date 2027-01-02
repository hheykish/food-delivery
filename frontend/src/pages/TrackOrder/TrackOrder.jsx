import { useContext, useEffect, useState } from 'react';
import './TrackOrder.css'
import axios from 'axios'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { StoreContext } from '../../Context/StoreContext'
import { ORDER_STEPS, statusMeta, fmtOrderDate, itemsText } from '../../utils/orderStatus'

const TrackOrder = () => {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [live, setLive] = useState(false)
  const { url, token, socket, setChatOpen } = useContext(StoreContext)
  const [params] = useSearchParams()
  const wantedId = params.get('orderId')

  const fetchOrders = async () => {
    try {
      const r = await axios.post(url + "/api/order/userorders", {}, { headers: { token } })
      const orders = (r.data.data || []).slice().sort((a, b) => new Date(b.date) - new Date(a.date))
      setOrder(orders.find((o) => o._id === wantedId) || orders[0] || null)
    } catch {
      toast.error("Couldn't load your order. Check your connection and refresh.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) fetchOrders()
    else setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, wantedId])

  useEffect(() => {
    if (!socket) return
    setLive(!!socket.connected)
    const onConnect = () => { setLive(true); if (token) fetchOrders() }
    const onDisconnect = () => setLive(false)
    const onUpdated = (updated) => {
      setOrder((prev) => {
        if (!prev) return prev
        if (updated._id !== prev._id) return prev
        if (updated.status !== prev.status) {
          toast.info(`Order update: your food is now "${updated.status}"`)
        }
        return updated
      })
    }
    const onDeleted = ({ _id } = {}) => setOrder((prev) => (prev && prev._id === _id ? null : prev))
    socket.on("connect", onConnect)
    socket.on("disconnect", onDisconnect)
    socket.on("order:updated", onUpdated)
    socket.on("order:created", onUpdated)
    socket.on("order:deleted", onDeleted)
    return () => {
      socket.off("connect", onConnect); socket.off("disconnect", onDisconnect)
      socket.off("order:updated", onUpdated); socket.off("order:created", onUpdated); socket.off("order:deleted", onDeleted)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, token])

  if (!token) {
    return (
      <div className='track'>
        <h2>Track your order</h2>
        <div className='track-empty'><p>Sign in to track your orders live.</p><Link className='track-btn' to='/menu'>Browse the menu</Link></div>
      </div>
    )
  }
  if (loading) return <div className='track'><p className='track-state'>Loading your order…</p></div>
  if (!order) {
    return (
      <div className='track'>
        <h2>Track your order</h2>
        <div className='track-empty'><p>No orders yet. Place an order and it will show up here with live tracking.</p><Link className='track-btn' to='/menu'>Browse the menu</Link></div>
      </div>
    )
  }

  const meta = statusMeta(order.status)
  const cancelled = order.status === 'Cancelled'
  const addr = order.address || {}

  return (
    <div className='track'>
      <div className='track-head'>
        <div>
          <h2>Track Order</h2>
          <p className='track-sub'>Ordered {fmtOrderDate(order.date)} · {order.payment ? 'Paid' : 'Payment pending'}</p>
        </div>
        <span className={`live-pill ${live ? 'is-live' : ''}`} role='status'><span className='live-dot' aria-hidden='true' />{live ? 'Live' : 'Reconnecting…'}</span>
      </div>

      <section className='track-card' aria-label='Order progress'>
        {cancelled ? (
          <p className='track-cancelled'>This order was cancelled. Need help? <button type='button' className='track-linklike' onClick={() => setChatOpen(true)}>Chat with us</button></p>
        ) : (
          <>
            <ol className='track-steps'>
              {ORDER_STEPS.map((label, i) => (
                <li key={label} className={`track-step ${i < meta.step ? 'is-done' : ''} ${i === meta.step ? 'is-current' : ''}`}>
                  <span className='track-step-dot' aria-hidden='true' />
                  <span className='track-step-label'>{label}</span>
                </li>
              ))}
            </ol>
            <p className='track-hint' aria-live='polite'>{meta.hint}</p>
          </>
        )}
      </section>

      <section className='track-card'>
        <h3>Items</h3>
        <ul className='track-items'>
          {(order.items || []).map((item, i) => (
            <li key={i}><span>{item.name} × {item.quantity}</span><span>₹{(item.price || 0) * item.quantity}</span></li>
          ))}
        </ul>
        <p className='track-total'><span>Total</span><b>₹{order.amount}.00</b></p>
        <p className='track-items-text'>{itemsText(order.items)}</p>
      </section>

      {(addr.street || addr.city) && (
        <section className='track-card'>
          <h3>Delivering to</h3>
          <p>{[addr.firstName, addr.lastName].filter(Boolean).join(' ')}</p>
          <p className='track-muted'>{[addr.street, addr.city, addr.state, addr.country, addr.zipcode].filter(Boolean).join(', ')}{addr.phone ? ` · ${addr.phone}` : ''}</p>
        </section>
      )}

      <p className='track-back'><Link to='/myorders'>← Back to My Orders</Link></p>
    </div>
  )
}

export default TrackOrder
