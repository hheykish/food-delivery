import chatModel from "../models/chatModel.js";

// GET /api/chat/history (auth) — the signed-in user's own conversation
const getHistory = async (req, res) => {
    try {
        const messages = await chatModel.find({ userId: req.body.userId }).sort({ createdAt: 1 }).limit(200);
        res.json({ success: true, data: messages });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// GET /api/chat/conversations (admin panel) — one entry per user, latest message first
const listConversations = async (req, res) => {
    try {
        const limit = Math.min(500, Math.max(1, parseInt(req.query.limit) || 200));
        const messages = await chatModel.find({}).sort({ createdAt: -1 }).limit(limit);
        const seen = new Map();
        for (const m of messages) {
            if (!seen.has(m.userId)) seen.set(m.userId, m);
        }
        res.json({ success: true, data: [...seen.values()] });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// GET /api/chat/:userId (admin panel) — one conversation
const getConversation = async (req, res) => {
    try {
        const messages = await chatModel.find({ userId: req.params.userId }).sort({ createdAt: 1 }).limit(200);
        res.json({ success: true, data: messages });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

export { getHistory, listConversations, getConversation };
