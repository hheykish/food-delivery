import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import chatModel from "./models/chatModel.js";
import orderModel from "./models/orderModel.js";
import userModel from "./models/userModel.js";

let io;
export const getIO = () => io;

// userIds with a pending "change address" prompt (next message = new address)
const awaitingAddress = new Set();

const fmtDate = (d) => new Date(d).toLocaleString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true,
});

const fmtAddress = (a) => a
    ? `${a.street}, ${a.city}, ${a.state}, ${a.country} ${a.zipcode} · Phone: ${a.phone}`
    : null;

async function saveAndSend(userId, sender, text) {
    const msg = await chatModel.create({ userId, sender, text });
    const payload = { _id: msg._id, userId, sender, text, createdAt: msg.createdAt };
    // deliver to every socket of that user (or that one guest session) + admins
    io.to(`user:${userId}`).to(`guest:${userId}`).emit("chat:message", payload);
    io.to("admins").emit("chat:message", payload);
    return payload;
}

async function latestOrder(userId) {
    return orderModel.findOne({ userId }).sort({ date: -1 });
}

// Bot replies for the quick questions; returns text sent to the user.
async function botReply(socket, userId, rawText) {
    const text = rawText.toLowerCase().trim();

    if (awaitingAddress.has(userId)) {
        awaitingAddress.delete(userId);
        const parts = rawText.split(",").map((p) => p.trim());
        if (parts.length < 5) {
            awaitingAddress.add(userId);
            return "That address looks incomplete. Please send it as: Street, City, State, Zipcode, Country, Phone";
        }
        const [street, city, state, zipcode, country, phone = ""] = parts;
        const existing = (await userModel.findById(userId))?.address || {};
        const address = { ...existing, street, city, state, zipcode, country, phone };
        await userModel.findByIdAndUpdate(userId, { address });
        // keep the in-flight (not delivered) order in sync so admin + tracking see it too
        const inFlight = await orderModel.findOne({ userId, status: { $ne: "Delivered" } }).sort({ date: -1 });
        if (inFlight) {
            inFlight.address = { ...inFlight.address, street, city, state, zipcode, country, phone };
            await inFlight.save();
            io.to(`user:${userId}`).emit("order:updated", inFlight);
            io.to("admins").emit("order:updated", inFlight);
        }
        io.to(`user:${userId}`).emit("user:updated", { address });
        return `Address updated to: ${fmtAddress(address)}. It is saved to your profile and applied to your current order.`;
    }

    if (/cancel/.test(text)) {
        const order = await latestOrder(userId);
        if (!order) return "You have no orders yet, so there is nothing to cancel.";
        if (order.status === "Delivered") return "That order is already Delivered and can't be cancelled. Please contact support for help.";
        order.status = "Cancelled";
        await order.save();
        io.to(`user:${userId}`).emit("order:updated", order);
        io.to("admins").emit("order:updated", order);
        return `Order cancelled. It was ${order.items.map((i) => `${i.name} x ${i.quantity}`).join(", ")} (₹${order.amount}).`;
    }

    if (/address/.test(text) && /(change|update|new)/.test(text)) {
        awaitingAddress.add(userId);
        const user = await userModel.findById(userId);
        const current = fmtAddress(user?.address) || fmtAddress((await latestOrder(userId))?.address);
        return `Sure — ${current ? `your current address is ${current}. ` : ""}Please send your new address as: Street, City, State, Zipcode, Country, Phone`;
    }

    if (/address/.test(text)) {
        const user = await userModel.findById(userId);
        const saved = await latestOrder(userId);
        const addr = fmtAddress(user?.address) || fmtAddress(saved?.address);
        return addr
            ? `Your delivery address is: ${addr}`
            : "No saved address yet. Place an order first, or type 'change address' and I'll save one for you.";
    }

    if (/(track|status|where)/.test(text)) {
        const order = await latestOrder(userId);
        if (!order) return "You have no orders yet. Once you place an order, I can track it here.";
        return `Your latest order (${order.items.map((i) => `${i.name} x ${i.quantity}`).join(", ")}, ₹${order.amount}, placed ${fmtDate(order.date)}) is currently: ${order.status}.`;
    }

    if (/my order|orders|what.*order|recent/.test(text)) {
        const orders = await orderModel.find({ userId }).sort({ date: -1 }).limit(3);
        if (!orders.length) return "You haven't placed any orders yet. Browse the menu and your first order will show up here.";
        return "Your recent orders:\n" + orders.map((o, i) =>
            `${i + 1}. ${o.items.map((it) => `${it.name} x ${it.quantity}`).join(", ")} — ₹${o.amount} — ${o.status} — ${fmtDate(o.date)}`).join("\n");
    }

    if (/(human|agent|support|help|complaint|issue|problem)/.test(text)) {
        return "I've passed this to our support team — they'll reply right here in real time. Meanwhile you can ask me about your order status or address.";
    }

    return "I can help with that. Try asking: 'track my order', 'my address', 'change address', or 'cancel my order' — or type anything and our support team will reply here.";
}

// Resolve identity from the handshake token. Admin requires a signed admin
// JWT matching ADMIN_EMAIL — a client-sent {role:'admin'} is never trusted.
// Unauthenticated sockets get a random per-connection guest identity.
function resolveIdentity(socket) {
    const token = socket.handshake.auth?.token;
    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase();
            if (decoded.role === 'admin' && adminEmail && (decoded.email || '').toLowerCase() === adminEmail) {
                return { userId: 'admin', role: 'admin', isGuest: false };
            }
            if (decoded.role !== 'admin' && decoded.id) {
                return { userId: String(decoded.id), role: 'user', isGuest: false };
            }
        } catch { /* expired/invalid token falls through to guest */ }
    }
    return { userId: `guest-${crypto.randomUUID()}`, role: 'guest', isGuest: true };
}

export const initSocket = (httpServer, corsOrigins) => {
    io = new Server(httpServer, { cors: { origin: corsOrigins || "*", credentials: true } });

    io.on("connection", (socket) => {
        const identity = resolveIdentity(socket);
        socket.userId = identity.userId;
        socket.userRole = identity.role;
        socket.isGuest = identity.isGuest;
        let lastMsgAt = 0;

        if (identity.role === 'admin') {
            socket.join("admins");
        } else if (identity.isGuest) {
            socket.join(`guest:${identity.userId}`);
        } else {
            socket.join(`user:${identity.userId}`);
        }

        socket.on("chat:message", async ({ text } = {}) => {
            if (socket.userRole === 'admin') return;
            const now = Date.now();
            if (now - lastMsgAt < 800) return; // per-socket throttle
            lastMsgAt = now;
            const clean = String(text || "").trim().slice(0, 1000);
            if (!clean) return;
            const userId = socket.userId;
            await saveAndSend(userId, "user", clean);
            if (socket.isGuest) {
                await saveAndSend(userId, "bot", "Hi! Sign in to see your orders and address here. You can also type your message and our support team will reply in this chat.");
                return;
            }
            await saveAndSend(userId, "bot", await botReply(socket, userId, clean));
        });

        socket.on("chat:admin", async ({ userId, text } = {}) => {
            if (socket.userRole !== 'admin' || !userId || !String(text || "").trim()) return;
            const msg = await chatModel.create({ userId, sender: "admin", text: String(text).trim().slice(0, 1000) });
            const payload = { _id: msg._id, userId, sender: "admin", text: msg.text, createdAt: msg.createdAt };
            io.to(`user:${userId}`).to(`guest:${userId}`).emit("chat:message", payload);
            io.to("admins").emit("chat:message", payload);
        });
    });

    return io;
};
