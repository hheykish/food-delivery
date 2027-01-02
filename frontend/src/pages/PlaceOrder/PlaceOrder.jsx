import { useContext, useEffect, useRef, useState } from 'react';
import './PlaceOrder.css'
import { StoreContext } from '../../Context/StoreContext'
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';

const PlaceOrder = () => {

    const [data, setData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        street: "",
        city: "",
        state: "",
        zipcode: "",
        country: "",
        phone: ""
    })

    const { getTotalCartAmount, token, food_list, cartItems, url, setCartItems, userAddress, coupon, setCoupon } = useContext(StoreContext);
    const [submitting, setSubmitting] = useState(false);
    const idempotencyKeyRef = useRef(null);

    const navigate = useNavigate();

    const onChangeHandler = (event) => {
        const name = event.target.name
        const value = event.target.value
        setData(data => ({ ...data, [name]: value }))
    }

    const placeOrder = async (e) => {
        e.preventDefault()
        if (submitting) return;
        setSubmitting(true);
        let orderItems = [];
        food_list.forEach((item) => {
            if (cartItems[item._id] > 0) {
                orderItems.push({ _id: item._id, quantity: cartItems[item._id] });
            }
        })
        if (!idempotencyKeyRef.current) {
            idempotencyKeyRef.current = (window.crypto?.randomUUID?.() || `idem-${Date.now()}-${Math.random()}`);
        }
        let orderData = {
            address: data,
            items: orderItems,
            couponCode: coupon?.code || "",
            idempotencyKey: idempotencyKeyRef.current,
        }
        let response;
        try {
            response = await axios.post(url + "/api/order/place", orderData, { headers: { token } });
        } catch {
            setSubmitting(false);
            toast.error("Could not reach the server. Please try again.");
            return;
        }
        if (response.data.success) {
            const { order, orderId, key } = response.data;
            if (!window.Razorpay) {
                toast.error("Razorpay SDK failed to load. Please refresh.");
                setSubmitting(false);
                return;
            }
            const options = {
                key,
                amount: order.amount,
                currency: order.currency,
                name: "EatSure",
                description: "Food Delivery Order",
                order_id: order.id,
                handler: async function (rzpResponse) {
                    const verifyRes = await axios.post(url + "/api/order/verify", {
                        orderId,
                        razorpay_order_id: rzpResponse.razorpay_order_id,
                        razorpay_payment_id: rzpResponse.razorpay_payment_id,
                        razorpay_signature: rzpResponse.razorpay_signature,
                    }, { headers: { token } });
                    setSubmitting(false);
                    if (verifyRes.data.success) {
                        setCartItems({});
                        setCoupon(null);
                        idempotencyKeyRef.current = null;
                        toast.success("Payment Successful");
                        navigate("/myorders");
                    } else {
                        toast.error("Payment verification failed");
                        navigate("/");
                    }
                },
                modal: {
                    ondismiss: async function () {
                        await axios.post(url + "/api/order/verify", {
                            orderId,
                            success: "false",
                        }, { headers: { token } });
                        idempotencyKeyRef.current = null;
                        setSubmitting(false);
                        toast.info("Payment cancelled");
                    },
                },
                prefill: {
                    name: `${data.firstName} ${data.lastName}`,
                    email: data.email,
                    contact: data.phone,
                },
                theme: {
                    color: "#ff6347",
                },
            };
            const rzp = new window.Razorpay(options);
            rzp.on("payment.failed", async function () {
                await axios.post(url + "/api/order/verify", {
                    orderId,
                    success: "false",
                }, { headers: { token } });
                idempotencyKeyRef.current = null;
                setSubmitting(false);
                toast.error("Payment failed");
            });
            rzp.open();
        }
        else {
            setSubmitting(false);
            toast.error(response.data.message || "Something Went Wrong")
        }
    }

    // prefill with the saved address (updated live when changed via chat)
    useEffect(() => {
        if (userAddress) setData((prev) => ({ ...prev, ...userAddress }));
    }, [userAddress])

    /* eslint-disable react-hooks/exhaustive-deps -- run on mount / token change only */
    useEffect(() => {
        if (!token) {
            toast.error("to place an order sign in first")
            navigate('/cart')
        }
        else if (getTotalCartAmount() === 0) {
            navigate('/cart')
        }
    }, [token])
    /* eslint-enable react-hooks/exhaustive-deps */

    return (
        <form onSubmit={placeOrder} className='place-order'>
            <div className="place-order-left">
                <p className='title'>Delivery Information</p>
                <div className="multi-field">
                    <input type="text" name='firstName' onChange={onChangeHandler} value={data.firstName} placeholder='First name' required />
                    <input type="text" name='lastName' onChange={onChangeHandler} value={data.lastName} placeholder='Last name' required />
                </div>
                <input type="email" name='email' onChange={onChangeHandler} value={data.email} placeholder='Email address' required />
                <input type="text" name='street' onChange={onChangeHandler} value={data.street} placeholder='Street' required />
                <div className="multi-field">
                    <input type="text" name='city' onChange={onChangeHandler} value={data.city} placeholder='City' required />
                    <input type="text" name='state' onChange={onChangeHandler} value={data.state} placeholder='State' required />
                </div>
                <div className="multi-field">
                    <input type="text" name='zipcode' onChange={onChangeHandler} value={data.zipcode} placeholder='Zip code' required />
                    <input type="text" name='country' onChange={onChangeHandler} value={data.country} placeholder='Country' required />
                </div>
                <input type="text" name='phone' onChange={onChangeHandler} value={data.phone} placeholder='Phone' required />
            </div>
            <div className="place-order-right">
                <div className="cart-total">
                    <h2>Cart Totals</h2>
                    <div>
                        <div className="cart-total-details"><p>Subtotal</p><p>₹{getTotalCartAmount()}</p></div>
                        <hr />
                        <div className="cart-total-details"><p>Delivery Fee</p><p>{coupon?.deliveryDiscount > 0 ? <span><s>₹59</s> FREE</span> : `₹${getTotalCartAmount() === 0 ? 0 : 59}`}</p></div>
                        {coupon?.discountAmount > 0 && (
                            <>
                                <hr />
                                <div className="cart-total-details coupon-discount-row"><p>Coupon ({coupon.code})</p><p>− ₹{coupon.discountAmount}</p></div>
                            </>
                        )}
                        <hr />
                        <div className="cart-total-details"><b>Total</b><b>₹{Math.max(0, getTotalCartAmount() + (getTotalCartAmount() === 0 ? 0 : 59) - (coupon?.discountAmount || 0) - (coupon?.deliveryDiscount || 0))}</b></div>
                    </div>
                </div>
                <button className='place-order-submit' type='submit' disabled={submitting}>{submitting ? 'Processing…' : 'Proceed To Payment'}</button>
            </div>
        </form>
    )
}

export default PlaceOrder
