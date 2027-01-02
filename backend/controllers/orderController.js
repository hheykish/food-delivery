import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";
import couponModel from "../models/couponModel.js";
import Razorpay from "razorpay";
import crypto from "crypto";
import mongoose from "mongoose";
import { getIO } from "../socket.js";
import { DELIVERY_FEE, couponEligibilityError, computeCouponDiscount } from "../utils/coupon.js";
import { recordCouponUsage } from "./couponController.js";

export const ORDER_STATUSES = ["Food Processing", "Out for delivery", "Delivered", "Cancelled"];

// push an order change to that user (storefront) and admins (panel) instantly
const emitOrder = (order, event = "order:updated") => {
    const io = getIO();
    if (!io) return;
    io.to(`user:${order.userId}`).emit(event, order);
    io.to("admins").emit(event, order);
};

// Lazily configured: a missing key must not crash the whole API at boot.
let razorpay = null;
try {
    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
        razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });
    }
} catch { razorpay = null; }

const pageParams = (req) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    return { page, limit, skip: (page - 1) * limit };
};

// Mark paid exactly once (verify + webhook both funnel here — idempotent).
const markPaid = async (order, razorpayPaymentId = "") => {
    if (order.paymentStatus === 'paid') return order;
    order.payment = true;
    order.paymentStatus = 'paid';
    if (razorpayPaymentId) order.razorpayPaymentId = razorpayPaymentId;
    await order.save();
    await recordCouponUsage(order);
    emitOrder(order);
    return order;
};

// Placing User Order for Frontend — totals are computed server-side from DB
// prices; any client-supplied amount is ignored.
const placeOrder = async (req, res) => {
    try {
        if (!razorpay) {
            return res.json({ success: false, message: "Payments are not configured on the server yet" });
        }
        const { items, address, couponCode, idempotencyKey } = req.body || {};
        if (!Array.isArray(items) || !items.length) {
            return res.json({ success: false, message: "Your cart is empty" });
        }
        if (typeof idempotencyKey === 'string' && idempotencyKey) {
            const existing = await orderModel.findOne({ idempotencyKey, userId: req.body.userId });
            if (existing) {
                const options = { amount: Math.round(existing.amount * 100), currency: "INR", receipt: String(existing._id) };
                const razorpayOrder = await razorpay.orders.create(options);
                existing.razorpayOrderId = razorpayOrder.id;
                if (existing.paymentStatus !== 'paid') existing.paymentStatus = 'pending';
                await existing.save();
                return res.json({ success: true, order: razorpayOrder, orderId: existing._id, key: process.env.RAZORPAY_KEY_ID });
            }
        }

        const ids = items.map((i) => i?._id);
        if (ids.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
            return res.json({ success: false, message: "Some items in your cart are unavailable" });
        }
        const foods = await foodModel.find({ _id: { $in: ids } });
        const byId = new Map(foods.map((f) => [String(f._id), f]));

        const orderItems = [];
        let subtotal = 0;
        for (const item of items) {
            const food = byId.get(String(item._id));
            const qty = parseInt(item.quantity);
            if (!food || !Number.isInteger(qty) || qty < 1 || qty > 50) {
                return res.json({ success: false, message: "Some items in your cart are unavailable" });
            }
            subtotal += food.price * qty;
            orderItems.push({ _id: String(food._id), name: food.name, price: food.price, category: food.category, quantity: qty });
        }

        let deliveryFee = DELIVERY_FEE;
        let discountAmount = 0;
        let appliedCode = "";
        if (typeof couponCode === 'string' && couponCode.trim()) {
            const coupon = await couponModel.findOne({ code: couponCode.trim().toUpperCase() });
            if (!coupon) return res.json({ success: false, message: "Invalid coupon code" });
            const eligible = coupon.categories?.length
                ? orderItems.filter((i) => coupon.categories.includes(i.category)).reduce((s, i) => s + i.price * i.quantity, 0)
                : subtotal;
            const paidOrderCount = await orderModel.countDocuments({ userId: req.body.userId, $or: [{ payment: true }, { paymentStatus: 'paid' }] });
            const userCouponUsage = coupon.usedBy.filter((u) => String(u.userId) === String(req.body.userId)).length;
            const err = couponEligibilityError(coupon, subtotal, { now: new Date(), paidOrderCount, userCouponUsage });
            if (err) return res.json({ success: false, message: err });
            const computed = computeCouponDiscount(coupon, eligible, deliveryFee, subtotal);
            discountAmount = computed.discountAmount;
            deliveryFee -= computed.deliveryDiscount;
            appliedCode = coupon.code;
        }

        const amount = Math.max(0, subtotal + deliveryFee - discountAmount);
        const newOrder = new orderModel({
            userId: req.body.userId,
            items: orderItems,
            amount,
            subtotal,
            deliveryFee,
            discountAmount,
            couponCode: appliedCode,
            address,
            paymentStatus: 'pending',
            ...(typeof idempotencyKey === 'string' && idempotencyKey ? { idempotencyKey } : {}),
        });
        await newOrder.save();
        await userModel.findByIdAndUpdate(req.body.userId, { cartData: {}, address });
        emitOrder(newOrder, "order:created");

        const razorpayOrder = await razorpay.orders.create({
            amount: Math.round(amount * 100),
            currency: "INR",
            receipt: newOrder._id.toString(),
        });
        newOrder.razorpayOrderId = razorpayOrder.id;
        await newOrder.save();

        res.json({
            success: true,
            order: razorpayOrder,
            orderId: newOrder._id,
            key: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Could not place order. Please try again." });
    }
};

// Listing Order for Admin panel (adminAuth) — paginated
const listOrders = async (req, res) => {
    try {
        const { page, limit, skip } = pageParams(req);
        const [data, total] = await Promise.all([
            orderModel.find({}).sort({ date: -1 }).skip(skip).limit(limit).lean(),
            orderModel.countDocuments({}),
        ]);
        res.json({ success: true, data, page, limit, total, pages: Math.ceil(total / limit) });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Error" });
    }
};

// User Orders for Frontend (auth) — newest first, capped
const userOrders = async (req, res) => {
    try {
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
        const orders = await orderModel.find({ userId: req.body.userId }).sort({ date: -1 }).limit(limit);
        res.json({ success: true, data: orders });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Error" });
    }
};

const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body || {};
        if (!mongoose.Types.ObjectId.isValid(orderId) || !ORDER_STATUSES.includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid order or status" });
        }
        const order = await orderModel.findByIdAndUpdate(orderId, { status }, { new: true });
        if (order) emitOrder(order);
        res.json({ success: true, message: "Status Updated" });
    } catch (error) {
        res.json({ success: false, message: "Error" });
    }
};

const verifyOrder = async (req, res) => {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    try {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.json({ success: false, message: "Invalid order" });
        }
        const order = await orderModel.findById(orderId);
        if (!order) return res.json({ success: false, message: "Order not found" });
        if (String(order.userId) !== String(req.body.userId)) {
            return res.status(403).json({ success: false, message: "Not authorized for this order" });
        }
        if (order.paymentStatus === 'paid') {
            return res.json({ success: true, message: "Paid" });
        }
        const hasSignature = razorpay_order_id && razorpay_payment_id && razorpay_signature;
        if (hasSignature) {
            const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
                .update(`${razorpay_order_id}|${razorpay_payment_id}`)
                .digest("hex");
            const sigBuf = Buffer.from(String(razorpay_signature));
            const expBuf = Buffer.from(expected);
            if (sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf)) {
                await markPaid(order, razorpay_payment_id);
                return res.json({ success: true, message: "Paid" });
            }
        }
        // failed / cancelled / invalid signature: flag it, NEVER delete the order
        if (order.paymentStatus !== 'paid') {
            order.paymentStatus = 'failed';
            await order.save();
            emitOrder(order);
        }
        res.json({ success: false, message: "Payment not verified" });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Not Verified" });
    }
};

// POST /api/order/webhook/payments (raw body, signature in header)
const razorpayWebhook = async (req, res) => {
    try {
        const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
        if (!secret) return res.status(503).json({ success: false, message: "Webhook not configured" });
        const signature = req.headers['x-razorpay-signature'];
        const expected = crypto.createHmac("sha256", secret).update(req.body).digest("hex");
        const sigBuf = Buffer.from(String(signature || ""));
        const expBuf = Buffer.from(expected);
        if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
            return res.status(400).json({ success: false, message: "Invalid webhook signature" });
        }
        const event = JSON.parse(req.body.toString('utf8'));
        const entity = event?.payload?.payment?.entity;
        const razorpayOrderId = entity?.order_id;
        if (razorpayOrderId) {
            const order = await orderModel.findOne({ razorpayOrderId });
            if (order) {
                if (event.event === 'payment.captured' || event.event === 'order.paid') {
                    await markPaid(order, entity?.id || '');
                } else if (event.event === 'payment.failed' && order.paymentStatus !== 'paid') {
                    order.paymentStatus = 'failed';
                    await order.save();
                    emitOrder(order);
                }
            }
        }
        res.json({ success: true });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ success: false, message: "Webhook error" });
    }
};

export { placeOrder, listOrders, userOrders, updateStatus, verifyOrder, razorpayWebhook };
