import { useContext, useEffect, useRef, useState } from 'react';
import './ChatWidget.css'
import axios from 'axios'
import { toast } from 'react-toastify'
import { StoreContext } from '../../Context/StoreContext'
import { playNotificationSound } from '../../utils/sound'

const QUICK = [
    { label: 'Track my order', text: 'Track my order' },
    { label: 'Order status', text: 'What is my order status?' },
    { label: "What's my order", text: "What's my order?" },
    { label: 'My address', text: 'What is my address?' },
    { label: 'Change address', text: 'I want to change my address' },
    { label: 'Talk to support', text: 'I need help from support' },
]

const ChatWidget = () => {
    const { socket, token, url, chatOpen: open, setChatOpen: setOpen, chatUnread: unread, setChatUnread: setUnread } = useContext(StoreContext)
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState('')
    const bottomRef = useRef(null)
    const openRef = useRef(open)
    useEffect(() => { openRef.current = open }, [open])

    // history for signed-in users
    useEffect(() => {
        if (!token) { setMessages([]); return }
        axios.post(url + '/api/chat/history', {}, { headers: { token } })
            .then((r) => { if (r.data.success) setMessages(r.data.data) })
            .catch(() => {})
    }, [token, url])

    // live incoming messages (bot + admin replies); notify with sound + toast when chat is closed
    useEffect(() => {
        if (!socket) return
        const onMessage = (msg) => {
            setMessages((prev) => prev.some((m) => m._id === msg._id) ? prev : [...prev, msg])
            if (msg.sender !== 'user' && !openRef.current) {
                setUnread((n) => n + 1)
                playNotificationSound()
                toast.info(`${msg.sender === 'admin' ? 'Support' : 'EatSure'}: ${String(msg.text).slice(0, 90)}`, { autoClose: 4000 })
            }
        }
        socket.on('chat:message', onMessage)
        return () => socket.off('chat:message', onMessage)
    }, [socket, setUnread])

    useEffect(() => {
        if (open) { setUnread(0); bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }
    }, [open, messages, setUnread])

    const send = (text) => {
        const clean = String(text || '').trim()
        if (!clean || !socket) return
        socket.emit('chat:message', { text: clean })
        setInput('')
    }

    return (
        <>
            <button
                type='button'
                className='chat-fab'
                aria-label={open ? 'Close support chat' : 'Open support chat'}
                onClick={() => setOpen((v) => !v)}
            >
                {open ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden='true'><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden='true'><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                )}
                {!open && unread > 0 && <span className='chat-fab-badge'>{unread}</span>}
            </button>

            {open && (
                <section className='chat-panel' aria-label='Support chat'>
                    <header className='chat-header'>
                        <div>
                            <p className='chat-title'>EatSure Support</p>
                            <p className='chat-subtitle'>{token ? 'Ask about orders, address & more' : 'Sign in for order-specific help'}</p>
                        </div>
                        <span className='chat-live-dot' title='Live' aria-hidden='true' />
                    </header>

                    <div className='chat-messages'>
                        {messages.length === 0 && (
                            <p className='chat-bubble bot'>Hi! I can track your order, show or change your address, or connect you with our support team.</p>
                        )}
                        {messages.map((m) => (
                            <p key={m._id || `${m.createdAt}-${m.text}`} className={`chat-bubble ${m.sender === 'user' ? 'user' : 'bot'}`}>
                                {m.text.split('\n').map((line, i) => <span key={i}>{line}{i < m.text.split('\n').length - 1 && <br />}</span>)}
                            </p>
                        ))}
                        <div ref={bottomRef} />
                    </div>

                    <div className='chat-quick'>
                        {QUICK.map((q) => (
                            <button key={q.label} type='button' onClick={() => send(q.text)}>{q.label}</button>
                        ))}
                    </div>

                    <form className='chat-input-row' onSubmit={(e) => { e.preventDefault(); send(input) }}>
                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder='Type a message…'
                            aria-label='Type a chat message'
                            maxLength={1000}
                        />
                        <button type='submit' aria-label='Send message'>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden='true'><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                        </button>
                    </form>
                </section>
            )}
        </>
    )
}

export default ChatWidget
