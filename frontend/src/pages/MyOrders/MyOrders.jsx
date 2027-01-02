import { useContext, useEffect, useRef, useState } from 'react';
import './MyOrders.css'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { StoreContext } from '../../Context/StoreContext';
import { assets } from '../../assets/assets';
import { statusMeta, fmtOrderDate, itemsText } from '../../utils/orderStatus';

const MyOrders = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const { url, token, socket } = useContext(StoreContext);
  const navigate = useNavigate();
  const statusById = useRef({});

  const fetchOrders = async () => {
    try {
      const response = await axios.post(url + "/api/order/userorders", {}, { headers: { token } });
      const orders = (response.data.data || []).slice().sort((a, b) => new Date(b.date) - new Date(a.date));
      orders.forEach((o) => { statusById.current[o._id] = o.status; });
      setData(orders);
    } catch {
      toast.error("Couldn't load your orders. Check your connection and refresh.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchOrders();
    else setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Live order changes pushed from admin / payments via socket — instant, no manual refresh needed.
  useEffect(() => {
    if (!socket) return;
    setLive(!!socket.connected);
    const onConnect = () => { setLive(true); if (token) fetchOrders(); };
    const onDisconnect = () => setLive(false);
    const onUpdated = (updated) => {
      const prevStatus = statusById.current[updated._id];
      statusById.current[updated._id] = updated.status;
      if (prevStatus && prevStatus !== updated.status) {
        toast.info(`Order update: ${itemsText(updated.items)} is now "${updated.status}"`);
      }
      setData((prev) => prev.some((o) => o._id === updated._id)
        ? prev.map((o) => o._id === updated._id ? updated : o)
        : [updated, ...prev]);
    };
    const onDeleted = ({ _id } = {}) => setData((prev) => prev.filter((o) => o._id !== _id));
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("order:updated", onUpdated);
    socket.on("order:created", onUpdated);
    socket.on("order:deleted", onDeleted);
    return () => {
      socket.off("connect", onConnect); socket.off("disconnect", onDisconnect);
      socket.off("order:updated", onUpdated); socket.off("order:created", onUpdated); socket.off("order:deleted", onDeleted);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, token]);

  return (
    <div className='my-orders'>
      <div className='my-orders-head'>
        <h2>My Orders</h2>
        {token && (
          <span className={`live-pill ${live ? 'is-live' : ''}`} role='status'>
            <span className='live-dot' aria-hidden='true' />{live ? 'Live updates on' : 'Reconnecting…'}
          </span>
        )}
      </div>

      {!token ? (
        <div className='my-orders-empty'>
          <p>Sign in to see your orders and track them live.</p>
          <Link className='my-orders-empty-btn' to='/menu'>Browse the menu</Link>
        </div>
      ) : loading ? (
        <p className='my-orders-state'>Loading your orders…</p>
      ) : data.length === 0 ? (
        <div className='my-orders-empty'>
          <p>No orders yet. Your first order will appear here with live tracking.</p>
          <Link className='my-orders-empty-btn' to='/menu'>Browse the menu</Link>
        </div>
      ) : (
        <div className="my-orders-list">
          {data.map((order) => {
            const meta = statusMeta(order.status);
            return (
              <article key={order._id} className='my-orders-order'>
                <div className='order-main'>
                  <span className='order-icon'><img src={assets.parcel_icon} alt="" /></span>
                  <div className='order-summary'>
                    <p className='order-items' title={itemsText(order.items)}>{itemsText(order.items)}</p>
                    <p className='order-meta'>
                      <b>₹{order.amount}.00</b>
                      <span>Items: {order.items.length}</span>
                      <span>{order.payment ? 'Paid' : 'Payment pending'}</span>
                      <span>{fmtOrderDate(order.date)}</span>
                    </p>
                  </div>
                  <span className={`status-pill ${meta.className}`}><span aria-hidden='true'>●</span> {order.status}</span>
                  <button
                    type='button'
                    className='order-track-btn'
                    onClick={() => navigate(`/track?orderId=${order._id}`)}
                  >
                    Track Order
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  )
}

export default MyOrders
