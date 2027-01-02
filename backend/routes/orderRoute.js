import express from 'express';
import authMiddleware from '../middleware/auth.js';
import adminAuth from '../middleware/adminAuth.js';
import rateLimit from '../middleware/rateLimit.js';
import { listOrders, placeOrder, updateStatus, userOrders, verifyOrder, razorpayWebhook } from '../controllers/orderController.js';

const orderRouter = express.Router();
const placeLimit = rateLimit({ windowMs: 60 * 1000, max: 10, key: 'place-order' });

orderRouter.get("/list", adminAuth, listOrders);
orderRouter.post("/userorders", authMiddleware, userOrders);
orderRouter.post("/place", authMiddleware, placeLimit, placeOrder);
orderRouter.post("/status", adminAuth, updateStatus);
orderRouter.post("/verify", authMiddleware, verifyOrder);
orderRouter.post("/webhook/payments", razorpayWebhook);

export default orderRouter;
