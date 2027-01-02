import express from "express"
import cors from 'cors'
import compression from 'compression'
import { createServer } from "http"
import { connectDB } from "./config/db.js"
import userRouter from "./routes/userRoute.js"
import foodRouter from "./routes/foodRoute.js"
import 'dotenv/config'
import cartRouter from "./routes/cartRoute.js"
import orderRouter from "./routes/orderRoute.js"
import chatRouter from "./routes/chatRoute.js"
import galleryRouter from "./routes/galleryRoute.js"
import settingsRouter from "./routes/settingsRoute.js"
import couponRouter from "./routes/couponRoute.js"
import contactRouter from "./routes/contactRoute.js"
import adminRouter from "./routes/adminRoute.js"
import { initSocket } from "./socket.js"
import mongoose from "mongoose"

// app config
const app = express()
const httpServer = createServer(app)
const port = process.env.PORT || 4000

// allowed browser origins (comma-separated CORS_ORIGINS, else local defaults)
const corsOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174')
    .split(',').map((s) => s.trim()).filter(Boolean)

app.disable('x-powered-by')
app.use(compression())
initSocket(httpServer, corsOrigins)

// security headers (helmet-equivalent subset)
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
    const apiOrigins = corsOrigins.join(' ')
    res.setHeader('Content-Security-Policy', [
        "default-src 'self'",
        "script-src 'self' https://checkout.razorpay.com https://cdn.razorpay.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        `img-src 'self' data: blob: ${apiOrigins} https://*.razorpay.com`,
        `connect-src 'self' ${apiOrigins} ws://localhost:4000 wss://*.razorpay.com https://api.razorpay.com`,
        "frame-src https://*.razorpay.com",
        "object-src 'none'",
        "base-uri 'self'",
        "frame-ancestors 'none'",
    ].join('; '))
    if (process.env.NODE_ENV === 'production') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
    }
    next()
})

// middlewares — webhook needs the raw body, so register its parser first
app.use('/api/order/webhook', express.raw({ type: 'application/json', limit: '1mb' }))
app.use(express.json({ limit: '1mb' }))
app.use(cors({ origin: corsOrigins }))

// db connection
connectDB()

// api endpoints
app.use("/api/user", userRouter)
app.use("/api/admin", adminRouter)
app.use("/api/food", foodRouter)
app.use("/images", express.static('uploads', {
    maxAge: '30d',
    immutable: true,
    setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff')
        res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox")
    },
}))
app.use("/api/cart", cartRouter)
app.use("/api/order", orderRouter)
app.use("/api/chat", chatRouter)
app.use("/api/gallery", galleryRouter)
app.use("/api/settings", settingsRouter)
app.use("/api/coupon", couponRouter)
app.use("/api/contact", contactRouter)

app.get("/", (req, res) => {
    res.send("API Working")
})

// unknown API route
app.use('/api', (req, res) => {
    res.status(404).json({ success: false, message: 'Not found' })
})

// central error handler (multer errors, JSON parse errors, etc.)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    if (err.name === 'MulterError' || err.message?.includes('Only JPG')) {
        return res.status(400).json({ success: false, message: err.message })
    }
    console.log(err.message)
    res.status(500).json({ success: false, message: 'Internal server error' })
})

httpServer.listen(port, () => console.log(`Server started on http://localhost:${port}`))

// graceful shutdown: stop accepting requests, finish in-flight, close DB
const shutdown = async (signal) => {
    console.log(`${signal} received — shutting down`)
    httpServer.close(async () => {
        try { await mongoose.disconnect(); } catch { /* already disconnected */ }
        process.exit(0)
    })
    setTimeout(() => process.exit(1), 10000).unref()
}
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
