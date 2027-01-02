import contactModel from "../models/contactModel.js";
import validator from "validator";

// POST /api/contact/message {name,email,message,website(honeypot)}
const submitMessage = async (req, res) => {
    const { name, email, message, website } = req.body || {};
    try {
        if (website) return res.json({ success: true, message: "Message sent" }); // honeypot: silently accept
        if (typeof name !== 'string' || !name.trim() || name.length > 100
            || typeof email !== 'string' || !validator.isEmail(email)
            || typeof message !== 'string' || !message.trim() || message.length > 2000) {
            return res.status(400).json({ success: false, message: 'Please enter your name, a valid email and a message' });
        }
        await contactModel.create({ kind: 'message', name: name.trim(), email: email.toLowerCase(), message: message.trim() });
        res.json({ success: true, message: "Message sent. We will get back to you soon." });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Could not send message. Please try again." });
    }
};

// POST /api/contact/subscribe {email}
const subscribe = async (req, res) => {
    const { email } = req.body || {};
    try {
        if (typeof email !== 'string' || !validator.isEmail(email)) {
            return res.status(400).json({ success: false, message: 'Please enter a valid email' });
        }
        const normalized = email.toLowerCase();
        const existing = await contactModel.findOne({ kind: 'subscribe', email: normalized });
        if (!existing) await contactModel.create({ kind: 'subscribe', email: normalized });
        res.json({ success: true, message: "Subscribed. Welcome to the EatSure family!" });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Could not subscribe. Please try again." });
    }
};

export { submitMessage, subscribe };
