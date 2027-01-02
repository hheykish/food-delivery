import { createContext, useEffect, useState } from "react";
import PropTypes from 'prop-types';
import { menu_list } from "../assets/assets";
import axios from "axios";
import { io } from "socket.io-client";
// eslint-disable-next-line react-refresh/only-export-components -- context + provider intentionally co-located
export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {

    const url = "http://localhost:4000"
    const [food_list, setFoodList] = useState([]);
    const [cartItems, setCartItems] = useState({});
    const [token, setToken] = useState("")
    const [socket, setSocket] = useState(null)
    const [userAddress, setUserAddress] = useState(null)
    // shared chat state: opened from the floating button, profile dropdown, or cart page
    const [chatOpen, setChatOpen] = useState(false)
    const [chatUnread, setChatUnread] = useState(0)
    // applied coupon {code, discountAmount, deliveryDiscount} or null
    const [coupon, setCoupon] = useState(null)


    const addToCart = async (itemId) => {
        if (!cartItems[itemId]) {
            setCartItems((prev) => ({ ...prev, [itemId]: 1 }));
        }
        else {
            setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] + 1 }));
        }
        if (token) {
            await axios.post(url + "/api/cart/add", { itemId }, { headers: { token } });
        }
    }

    const removeFromCart = async (itemId) => {
        setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] - 1 }))
        if (token) {
            await axios.post(url + "/api/cart/remove", { itemId }, { headers: { token } });
        }
    }

    const getTotalCartAmount = () => {
        let totalAmount = 0;
        for (const item in cartItems) {
            if (cartItems[item] > 0) {
                let itemInfo = food_list.find((product) => product._id === item);
                if (itemInfo) totalAmount += itemInfo.price * cartItems[item];
            }
        }
        return totalAmount;
    }

    const fetchFoodList = async () => {
        const response = await axios.get(url + "/api/food/list");
        setFoodList(response.data.data)
    }

    const loadCartData = async (token) => {
        try {
            const response = await axios.post(url + "/api/cart/get", {}, { headers: token });
            if (response.data.success && response.data.cartData && typeof response.data.cartData === 'object') {
                setCartItems(response.data.cartData);
            } else if (response.data.code === 'TOKEN_EXPIRED' || /Not Authorized/.test(response.data.message || '')) {
                // stale/rotated token (e.g. after a secret rotation): drop it
                localStorage.removeItem("token");
                localStorage.removeItem("refreshToken");
                setToken("");
                setCartItems({});
            }
        } catch {
            setCartItems({});
        }
    }

    // keep context token in sync when the axios interceptor refreshes it
    useEffect(() => {
        const onRefreshed = () => setToken(localStorage.getItem("token") || "");
        window.addEventListener('token-refreshed', onRefreshed);
        return () => window.removeEventListener('token-refreshed', onRefreshed);
    }, [])

    useEffect(() => {
        async function loadData() {
            await fetchFoodList();
            if (localStorage.getItem("token")) {
                setToken(localStorage.getItem("token"))
                await loadCartData({ token: localStorage.getItem("token") })
            }
        }
        loadData()
    }, [])

    // one live socket for the whole app; reconnects with the JWT after sign-in/out
    useEffect(() => {
        const s = io(url, { auth: { token: token || undefined } });
        setSocket(s);
        const onUserUpdated = ({ address } = {}) => { if (address) setUserAddress(address); };
        const onFoodChanged = () => { fetchFoodList(); };
        const onCartUpdated = ({ cartData } = {}) => { if (cartData) setCartItems(cartData); };
        // resync after a drop/reconnect so nothing changed while offline is missed
        const onConnect = () => {
            fetchFoodList();
            if (localStorage.getItem("token")) loadCartData({ token: localStorage.getItem("token") }).catch(() => {});
        };
        s.on("user:updated", onUserUpdated);
        s.on("food:changed", onFoodChanged);
        s.on("cart:updated", onCartUpdated);
        s.on("connect", onConnect);
        return () => { s.off("user:updated", onUserUpdated); s.off("food:changed", onFoodChanged); s.off("cart:updated", onCartUpdated); s.off("connect", onConnect); s.disconnect(); };
    }, [token])

    // saved profile address (prefills checkout, kept in sync by chat)
    useEffect(() => {
        if (!token) { setUserAddress(null); return; }
        axios.post(url + "/api/user/profile", {}, { headers: { token } })
            .then((r) => { if (r.data.success && r.data.data.address) setUserAddress(r.data.data.address); })
            .catch(() => {});
    }, [token])

    const contextValue = {
        url,
        food_list,
        menu_list,
        cartItems,
        addToCart,
        removeFromCart,
        getTotalCartAmount,
        token,
        setToken,
        loadCartData,
        setCartItems,
        socket,
        userAddress,
        chatOpen,
        setChatOpen,
        chatUnread,
        setChatUnread,
        coupon,
        setCoupon
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    )

}

StoreContextProvider.propTypes = {
    children: PropTypes.node,
};

export default StoreContextProvider;