import { useEffect } from 'react'
import { io } from 'socket.io-client'
import { toast } from 'react-toastify'
import { url } from '../../assets/assets'
import { playNotificationSound } from '../../utils/sound'

// Global admin alerts: sound + toast on every new order and incoming chat message,
// no matter which admin page is open.
const AdminNotify = () => {
    useEffect(() => {
        const socket = io(url, { auth: { token: localStorage.getItem('adminToken') } })

        socket.on('order:created', (order) => {
            playNotificationSound()
            const items = (order.items || []).map((i) => `${i.name} x ${i.quantity}`).join(', ')
            toast.success(`New order ₹${order.amount} — ${items}`, { autoClose: 6000 })
        })

        socket.on('chat:message', (msg) => {
            if (msg.sender !== 'user') return
            playNotificationSound()
            toast.info(`New chat message: ${String(msg.text).slice(0, 90)}`, { autoClose: 6000 })
        })

        return () => socket.disconnect()
    }, [])

    return null
}

export default AdminNotify
