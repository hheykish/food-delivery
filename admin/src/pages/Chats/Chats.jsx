import { useEffect, useRef, useState } from 'react';
import './Chats.css'
import axios from 'axios'
import { io } from 'socket.io-client'
import { url } from '../../assets/assets'

const Chats = () => {
    const [conversations, setConversations] = useState([])
    const [activeUserId, setActiveUserId] = useState(null)
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState('')
    const socketRef = useRef(null)
    const bottomRef = useRef(null)

    const fetchConversations = async () => {
        const r = await axios.get(`${url}/api/chat/conversations`)
        if (r.data.success) setConversations(r.data.data)
    }

    const openConversation = async (userId) => {
        setActiveUserId(userId)
        const r = await axios.get(`${url}/api/chat/${userId}`)
        if (r.data.success) setMessages(r.data.data)
    }

    useEffect(() => {
        fetchConversations()
        const socket = io(url, { auth: { token: localStorage.getItem('adminToken') } })
        socketRef.current = socket
        socket.on('chat:message', (msg) => {
            setConversations((prev) => {
                const rest = prev.filter((c) => c.userId !== msg.userId)
                return [{ ...msg }, ...rest]
            })
            if (msg.userId === activeUserIdRef.current) {
                setMessages((prev) => prev.some((m) => m._id === msg._id) ? prev : [...prev, msg])
            }
        })
        return () => socket.disconnect()
    }, [])

    // ref so the socket handler always sees the currently open conversation
    const activeUserIdRef = useRef(null)
    useEffect(() => { activeUserIdRef.current = activeUserId }, [activeUserId])
    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

    const send = (e) => {
        e.preventDefault()
        const text = input.trim()
        if (!text || !activeUserId || !socketRef.current) return
        socketRef.current.emit('chat:admin', { userId: activeUserId, text })
        setInput('')
    }

    return (
        <div className='chats add'>
            <h3>Support Chats</h3>
            <div className='chats-layout'>
                <div className='chats-list'>
                    {conversations.length === 0 && <p className='chats-empty'>No conversations yet. Messages from the storefront support chat will appear here live.</p>}
                    {conversations.map((c) => (
                        <button
                            key={c.userId}
                            type='button'
                            className={`chat-conv ${c.userId === activeUserId ? 'is-active' : ''}`}
                            onClick={() => openConversation(c.userId)}
                        >
                            <span className='chat-conv-id'>{c.userId === 'guest' ? 'Guest visitor' : `User ${c.userId.slice(-6)}`}</span>
                            <span className='chat-conv-preview'>{c.text}</span>
                            <span className='chat-conv-time'>{new Date(c.createdAt).toLocaleString("en-IN", { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
                        </button>
                    ))}
                </div>

                <div className='chats-thread'>
                    {activeUserId ? (
                        <>
                            <div className='chats-messages'>
                                {messages.map((m) => (
                                    <p key={m._id} className={`chats-bubble ${m.sender === 'admin' ? 'admin' : m.sender === 'user' ? 'user' : 'bot'}`}>
                                        {m.sender === 'bot' && <span className='chats-sender'>Auto-reply</span>}
                                        {m.text}
                                    </p>
                                ))}
                                <div ref={bottomRef} />
                            </div>
                            <form className='chats-input-row' onSubmit={send}>
                                <input value={input} onChange={(e) => setInput(e.target.value)} placeholder='Reply to customer…' aria-label='Reply to customer' maxLength={1000} />
                                <button type='submit'>Send</button>
                            </form>
                        </>
                    ) : (
                        <p className='chats-empty'>Select a conversation to view and reply in real time.</p>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Chats
