import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: "" },
    discountType: { type: String, enum: ["percentage", "fixed", "free_delivery"], required: true },
    discountValue: { type: Number, default: 0, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscountAmount: { type: Number, default: 0, min: 0 }, // 0 = uncapped
    categories: { type: [String], default: [] }, // empty = all foods
    firstOrderOnly: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    startsAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    maxTotalUsage: { type: Number, default: 0, min: 0 }, // 0 = unlimited
    perUserLimit: { type: Number, default: 1, min: 0 }, // 0 = unlimited
    usedBy: [{
        userId: { type: String, required: true },
        orderId: { type: String, default: "" },
        discountAmount: { type: Number, default: 0 },
        date: { type: Date, default: Date.now },
    }],
}, { timestamps: true });

const couponModel = mongoose.models.coupon || mongoose.model("coupon", couponSchema);
export default couponModel;
