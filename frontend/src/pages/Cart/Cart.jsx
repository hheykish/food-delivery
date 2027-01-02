import { useContext, useEffect, useState } from 'react';
import './Cart.css'
import { StoreContext } from '../../Context/StoreContext'
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const DELIVERY_FEE = 59;

const Cart = () => {

  const { cartItems, food_list, removeFromCart, getTotalCartAmount, url, setChatOpen, chatUnread, token, coupon, setCoupon } = useContext(StoreContext);
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [couponMsg, setCouponMsg] = useState("");
  const [available, setAvailable] = useState([]);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    axios.get(url + "/api/coupon/list")
      .then((r) => { if (r.data.success) setAvailable(r.data.data); })
      .catch(() => { });
  }, [url]);

  const cartItemsPayload = () => food_list
    .filter((item) => cartItems && cartItems[item._id] > 0)
    .map((item) => ({ _id: item._id, quantity: cartItems[item._id] }));

  const applyCoupon = async (presetCode) => {
    const toApply = (presetCode || code).trim().toUpperCase();
    if (!toApply) return;
    if (!token) {
      setCouponMsg("Sign in to apply a coupon");
      return;
    }
    setApplying(true);
    setCouponMsg("");
    try {
      const r = await axios.post(url + "/api/coupon/validate", { code: toApply, items: cartItemsPayload() }, { headers: { token } });
      if (r.data.success) {
        setCoupon(r.data.data);
        setCouponMsg(`${r.data.data.code} applied`);
        toast.success("Coupon applied");
      } else {
        setCoupon(null);
        setCouponMsg(r.data.message || "Invalid coupon");
      }
    } catch {
      setCouponMsg("Could not validate coupon. Please try again.");
    } finally {
      setApplying(false);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCode("");
    setCouponMsg("");
  };

  const subtotal = getTotalCartAmount();
  const deliveryFee = subtotal === 0 ? 0 : DELIVERY_FEE;
  const discount = coupon ? (coupon.discountAmount || 0) : 0;
  const deliveryDiscount = coupon ? (coupon.deliveryDiscount || 0) : 0;
  const total = subtotal === 0 ? 0 : Math.max(0, subtotal + deliveryFee - discount - deliveryDiscount);

  return (
    <div className='cart'>
      <div className="cart-items">
        <div className="cart-items-title">
          <p>Items</p> <p>Title</p> <p>Price</p> <p>Quantity</p> <p>Total</p> <p>Remove</p>
        </div>
        <br />
        <hr />
        {food_list.map((item, index) => {
          if (cartItems && cartItems[item._id] > 0) {
            return (<div key={index}>
              <div className="cart-items-title cart-items-item">
                <img src={url + "/images/" + item.image} alt={item.name} />
                <p>{item.name}</p>
                <p>₹{item.price}</p>
                <div>{cartItems[item._id]}</div>
                <p>₹{item.price * cartItems[item._id]}</p>
                <p className='cart-items-remove-icon' onClick={() => removeFromCart(item._id)}>x</p>
              </div>
              <hr />
            </div>)
          }
        })}
        {subtotal === 0 && <p className='cart-empty'>Your cart is empty. Add something tasty from the menu.</p>}
      </div>
      <div className="cart-bottom">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <div className="cart-total-details"><p>Subtotal</p><p>₹{subtotal}</p></div>
            <hr />
            <div className="cart-total-details"><p>Delivery Fee</p><p>{deliveryDiscount > 0 ? <span><s>₹{deliveryFee}</s> FREE</span> : `₹${deliveryFee}`}</p></div>
            {discount > 0 && subtotal > 0 && (
              <>
                <hr />
                <div className="cart-total-details coupon-discount-row"><p>Coupon ({coupon.code})</p><p>− ₹{discount}</p></div>
              </>
            )}
            <hr />
            <div className="cart-total-details"><b>Total</b><b>₹{total}</b></div>
          </div>
          <button disabled={subtotal === 0} onClick={() => navigate('/order')}>PROCEED TO CHECKOUT</button>
          <div className='cart-chat-help'>
            <p>Need help with your cart or order?</p>
            <button type='button' className='cart-chat-btn' onClick={() => setChatOpen(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden='true'><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
              Chat with us{chatUnread > 0 ? ` (${chatUnread})` : ''}
            </button>
          </div>
        </div>
        <div className="cart-promocode">
          <div>
            <p>If you have a promo code, Enter it here</p>
            {available.length > 0 && (
              <div className='coupon-list'>
                {available.map((c) => (
                  <button
                    type='button'
                    key={c.code}
                    className={`coupon-chip ${coupon?.code === c.code ? 'is-applied' : ''}`}
                    onClick={() => coupon?.code === c.code ? removeCoupon() : applyCoupon(c.code)}
                    title={`${c.description || ''} Minimum order ₹${c.minOrderAmount}. Expires ${new Date(c.expiresAt).toLocaleDateString('en-IN')}`}
                  >
                    <span className='coupon-chip-code'>{c.code}</span>
                    <span className='coupon-chip-desc'>{c.description || (c.discountType === 'free_delivery' ? 'Free delivery' : `${c.discountValue}${c.discountType === 'percentage' ? '%' : ''} off`)}</span>
                    <span className='coupon-chip-min'>min ₹{c.minOrderAmount}</span>
                  </button>
                ))}
              </div>
            )}
            {coupon ? (
              <div className='coupon-applied'>
                <span>{coupon.code} applied — you save ₹{(coupon.discountAmount || 0) + (coupon.deliveryDiscount || 0)}</span>
                <button type='button' onClick={removeCoupon}>Remove</button>
              </div>
            ) : (
              <div className='cart-promocode-input'>
                <input type="text" placeholder='promo code' value={code} onChange={(e) => setCode(e.target.value)} aria-label='Coupon code' />
                <button type='button' disabled={applying} onClick={() => applyCoupon()}>Apply</button>
              </div>
            )}
            {couponMsg && <p className={`coupon-msg ${coupon ? 'is-ok' : 'is-err'}`} role='status'>{couponMsg}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart
