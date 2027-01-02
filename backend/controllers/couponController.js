import couponModel from "../models/couponModel.js";
import orderModel from "../models/orderModel.js";
import foodModel from "../models/foodModel.js";
import { DELIVERY_FEE, couponEligibilityError, computeCouponDiscount } from "../utils/coupon.js";

const publicFields = 'code description discountType discountValue minOrderAmount maxDiscountAmount categories firstOrderOnly expiresAt';

// resolve the subtotal a coupon may discount (category-restricted coupons
// only count matching items, priced from the DB — never the client)
async function eligibleSubtotalFor(coupon, items) {
    const ids = items.map((i) => i._id);
    const foods = await foodModel.find({ _id: { $in: ids } }).select('price category');
    const byId = new Map(foods.map((f) => [String(f._id), f]));
    let subtotal = 0;
    let eligible = 0;
    for (const item of items) {
        const food = byId.get(String(item._id));
        if (!food) continue;
        const line = food.price * item.quantity;
        subtotal += line;
        if (!coupon.categories?.length || coupon.categories.includes(food.category)) eligible += line;
    }
    return { subtotal, eligible };
}

async function eligibilityContext(coupon, userId) {
    const [paidOrderCount, userCouponUsage] = await Promise.all([
        orderModel.countDocuments({ userId, $or: [{ payment: true }, { paymentStatus: 'paid' }] }),
        couponModel.countDocuments({ _id: coupon._id, 'usedBy.userId': userId }),
    ]);
    const userUsage = coupon.usedBy.filter((u) => String(u.userId) === String(userId)).length;
    return { now: new Date(), paidOrderCount, userCouponUsage: userUsage };
}

// GET /api/coupon/list — active, unexpired coupons for the cart page
const listCoupons = async (req, res) => {
    try {
        const now = new Date();
        const coupons = await couponModel.find({
            isActive: true,
            expiresAt: { $gt: now },
            $or: [{ startsAt: { $exists: false } }, { startsAt: { $lte: now } }],
        }).select(publicFields).sort({ code: 1 }).limit(50).lean();
        res.json({ success: true, data: coupons });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Error" });
    }
};

// POST /api/coupon/validate (auth) { code, items:[{_id,quantity}] }
const validateCoupon = async (req, res) => {
    const { code, items } = req.body || {};
    try {
        if (typeof code !== 'string' || !Array.isArray(items) || !items.length) {
            return res.json({ success: false, message: 'Enter a coupon code' });
        }
        const coupon = await couponModel.findOne({ code: code.trim().toUpperCase() });
        if (!coupon) return res.json({ success: false, message: 'Invalid coupon code' });
        const { subtotal, eligible } = await eligibleSubtotalFor(coupon, items);
        const ctx = await eligibilityContext(coupon, req.body.userId);
        const err = couponEligibilityError(coupon, subtotal, ctx);
        if (err) return res.json({ success: false, message: err });
        const { discountAmount, deliveryDiscount } = computeCouponDiscount(coupon, eligible, DELIVERY_FEE, subtotal);
        res.json({
            success: true,
            data: {
                code: coupon.code,
                discountAmount,
                deliveryDiscount,
                discountType: coupon.discountType,
                expiresAt: coupon.expiresAt,
            },
        });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Error validating coupon" });
    }
};

// record usage exactly once per order (called when payment succeeds)
export const recordCouponUsage = async (order) => {
    if (!order.couponCode || order.couponCounted) return;
    const coupon = await couponModel.findOne({ code: order.couponCode });
    if (!coupon) return;
    coupon.usedBy.push({
        userId: order.userId,
        orderId: String(order._id),
        discountAmount: order.discountAmount || 0,
        date: new Date(),
    });
    await coupon.save();
    order.couponCounted = true;
    await order.save();
};

// ---- Admin CRUD (adminAuth) ----

const adminListCoupons = async (req, res) => {
    try {
        const coupons = await couponModel.find({}).sort({ createdAt: -1 }).lean();
        const data = coupons.map((c) => ({ ...c, usageCount: c.usedBy?.length || 0 }));
        res.json({ success: true, data });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Error" });
    }
};

const sanitizeCouponBody = (body) => ({
    code: String(body.code || '').trim().toUpperCase(),
    description: String(body.description || '').slice(0, 200),
    discountType: ['percentage', 'fixed', 'free_delivery'].includes(body.discountType) ? body.discountType : 'percentage',
    discountValue: Math.max(0, Number(body.discountValue) || 0),
    minOrderAmount: Math.max(0, Number(body.minOrderAmount) || 0),
    maxDiscountAmount: Math.max(0, Number(body.maxDiscountAmount) || 0),
    categories: Array.isArray(body.categories) ? body.categories.map(String).slice(0, 20) : [],
    firstOrderOnly: Boolean(body.firstOrderOnly),
    isActive: body.isActive !== false,
    startsAt: body.startsAt ? new Date(body.startsAt) : new Date(),
    expiresAt: body.expiresAt ? new Date(body.expiresAt) : new Date(Date.now() + 30 * 864e5),
    maxTotalUsage: Math.max(0, parseInt(body.maxTotalUsage) || 0),
    perUserLimit: Math.max(0, parseInt(body.perUserLimit) || 0),
});

const createCoupon = async (req, res) => {
    try {
        const data = sanitizeCouponBody(req.body || {});
        if (!data.code) return res.status(400).json({ success: false, message: 'Coupon code is required' });
        const coupon = await couponModel.create(data);
        res.json({ success: true, message: 'Coupon created', data: coupon });
    } catch (error) {
        console.log(error.message);
        res.status(400).json({ success: false, message: 'Could not create coupon (code may already exist)' });
    }
};

const updateCoupon = async (req, res) => {
    try {
        const data = sanitizeCouponBody(req.body || {});
        delete data.code; // code is immutable after creation
        const coupon = await couponModel.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
        if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
        res.json({ success: true, message: 'Coupon updated', data: coupon });
    } catch (error) {
        console.log(error.message);
        res.status(400).json({ success: false, message: 'Could not update coupon' });
    }
};

const deleteCoupon = async (req, res) => {
    try {
        const coupon = await couponModel.findById(req.params.id);
        if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
        if (coupon.usedBy?.length) {
            coupon.isActive = false; // preserve usage history; deactivate instead of deleting
            await coupon.save();
            return res.json({ success: true, message: 'Coupon has usage history — deactivated instead of deleted' });
        }
        await couponModel.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Coupon deleted' });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: 'Error' });
    }
};

export { listCoupons, validateCoupon, adminListCoupons, createCoupon, updateCoupon, deleteCoupon };
