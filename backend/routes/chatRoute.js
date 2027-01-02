import express from "express";
import authMiddleware from "../middleware/auth.js";
import adminAuth from "../middleware/adminAuth.js";
import { getHistory, listConversations, getConversation } from "../controllers/chatController.js";

const chatRouter = express.Router();

// registered before /:userId so "history"/"conversations" aren't captured as a userId
chatRouter.get("/conversations", adminAuth, listConversations);
chatRouter.post("/history", authMiddleware, getHistory);
chatRouter.get("/:userId", adminAuth, getConversation);

export default chatRouter;
