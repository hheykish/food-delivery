import { useCallback, useContext, useEffect, useState } from 'react';
import './Header.css'
import axios from 'axios'
import { StoreContext } from '../../Context/StoreContext'

const Header = () => {
    const { url, socket } = useContext(StoreContext)
    const [banner, setBanner] = useState("")

    const fetchBanner = useCallback(async () => {
        try {
            const r = await axios.get(url + "/api/settings/banner")
            if (r.data.success) setBanner(r.data.data.image || "")
        } catch { /* fall back to the bundled CSS banner */ }
    }, [url])

    useEffect(() => { fetchBanner() }, [fetchBanner])

    // admin banner changes appear here instantly
    useEffect(() => {
        if (!socket) return
        const onChanged = ({ image } = {}) => setBanner(image || "")
        socket.on("banner:changed", onChanged)
        socket.on("connect", fetchBanner)
        return () => { socket.off("banner:changed", onChanged); socket.off("connect", fetchBanner) }
    }, [socket, fetchBanner])

    return (
        <div className='header' style={banner ? { backgroundImage: `url("${url}/images/${encodeURIComponent(banner)}")` } : undefined}>
            <div className='header-overlay'></div>
            <div className='header-contents'>
                <div className='header-badge'>
                    <span className='header-badge-dot'></span>
                    <span>30-Min Express Delivery &bull; Freshly Prepared</span>
                </div>
                <h2>Order your favourite food, delivered hot.</h2>
                <p>Choose from a curated menu of freshly crafted dishes made with the finest ingredients. Satisfy your cravings and elevate your everyday dining with EatSure.</p>
                <div className='header-actions'>
                    <a href='#explore-menu' className='header-cta'>
                        Explore Menu
                        <span className='header-cta-arrow'>&rarr;</span>
                    </a>
                    <div className='header-stats'>
                        <div className='header-stat'>
                            <strong>4.9&#9733;</strong>
                            <span>Customer Rating</span>
                        </div>
                        <div className='header-stat-divider'></div>
                        <div className='header-stat'>
                            <strong>30 min</strong>
                            <span>Avg. Delivery</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Header
