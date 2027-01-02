import mongoose from 'mongoose';
import 'dotenv/config';
import couponModel from '../models/couponModel.js';

// Idempotent seed of the launch coupons. Safe to re-run: upserts by code and
// never touches usage history (usedBy) on existing coupons.
const COUPONS = [
    { code: 'WELCOME10', description: '10% off your order', discountType: 'percentage', discountValue: 10, minOrderAmount: 199, maxDiscountAmount: 50 },
    { code: 'EATSURE20', description: '20% off big orders', discountType: 'percentage', discountValue: 20, minOrderAmount: 399, maxDiscountAmount: 100 },
    { code: 'SAVE50', description: '₹50 off', discountType: 'fixed', discountValue: 50, minOrderAmount: 249, maxDiscountAmount: 50 },
    { code: 'FIRSTORDER', description: '15% off your first order', discountType: 'percentage', discountValue: 15, minOrderAmount: 299, maxDiscountAmount: 75, firstOrderOnly: true },
    { code: 'FLAT100', description: '₹100 off', discountType: 'fixed', discountValue: 100, minOrderAmount: 599, maxDiscountAmount: 100 },
    { code: 'WEEKEND15', description: '15% weekend treat', discountType: 'percentage', discountValue: 15, minOrderAmount: 349, maxDiscountAmount: 100 },
    { code: 'FREESHIP', description: 'Free delivery', discountType: 'free_delivery', discountValue: 0, minOrderAmount: 149, maxDiscountAmount: 0 },
];

const run = async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 90 * 864e5);
    for (const c of COUPONS) {
        await couponModel.updateOne(
            { code: c.code },
            { $set: { ...c, isActive: true, startsAt: now, expiresAt }, $setOnInsert: { usedBy: [] } },
            { upsert: true }
        );
        console.log(`seeded ${c.code}`);
    }
    await mongoose.disconnect();
    console.log('done');
};

run().catch((e) => { console.error(e.message); process.exit(1); });
