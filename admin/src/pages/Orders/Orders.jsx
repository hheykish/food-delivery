import { useEffect, useState } from 'react';
import './Orders.css'
import { toast } from 'react-toastify';
import axios from 'axios';
import { io } from 'socket.io-client';
import { assets, url } from '../../assets/assets';

const formatOrderTime = (date) => date ? new Date(date).toLocaleString("en-IN", {
  day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true,
}) : "—";

const Order = () => {

  const [orders, setOrders] = useState([]);

  const fetchAllOrders = async () => {
    const response = await axios.get(`${url}/api/order/list`)
    if (response.data.success) {
      setOrders(response.data.data.reverse());
      console.log(response.data.data);
    }
    else {
      toast.error("Error")
    }
  }

  const statusHandler = async (event,orderId) => {
    console.log(event,orderId);
    const response = await axios.post(`${url}/api/order/status`,{
      orderId,
      status:event.target.value
    })
    if(response.data.success)
    {
      await fetchAllOrders();
    }
  }


  useEffect(() => {
    fetchAllOrders();
    // live order updates from the storefront (new orders, status, payment)
    const socket = io(url, { auth: { token: localStorage.getItem('adminToken') } });
    const upsert = (order) => setOrders((prev) => {
      const exists = prev.some((o) => o._id === order._id);
      const next = exists ? prev.map((o) => o._id === order._id ? order : o) : [order, ...prev];
      return next;
    });
    socket.on("order:created", upsert);
    socket.on("order:updated", upsert);
    socket.on("order:deleted", ({ _id } = {}) => setOrders((prev) => prev.filter((o) => o._id !== _id)));
    return () => socket.disconnect();
  }, [])

  return (
    <div className='order add'>
      <h3>Order Page</h3>
      <div className="order-list">
        {orders.map((order, index) => (
          <div key={index} className='order-item'>
            <img src={assets.parcel_icon} alt="" />
            <div>
              <p className='order-item-food'>
                {order.items.map((item, index) => {
                  if (index === order.items.length - 1) {
                    return item.name + " x " + item.quantity
                  }
                  else {
                    return item.name + " x " + item.quantity + ", "
                  }
                })}
                </p>
              <p className='order-item-name'>{[order.address?.firstName, order.address?.lastName].filter(Boolean).join(' ') || '—'}</p>
              <div className='order-item-address'>
                <p>{order.address?.street ? order.address.street + "," : '—'}</p>
                <p>{[order.address?.city, order.address?.state, order.address?.country, order.address?.zipcode].filter(Boolean).join(', ') || '—'}</p>
              </div>
              <p className='order-item-phone'>{order.address?.phone || '—'}</p>
              <p className='order-item-date'>Ordered: {formatOrderTime(order.date)}</p>
            </div>
            <p>Items : {order.items.length}</p>
            <p>₹{order.amount}</p>
            <select onChange={(e)=>statusHandler(e,order._id)} value={order.status} name="" id="">
              <option value="Food Processing">Food Processing</option>
              <option value="Out for delivery">Out for delivery</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Order
