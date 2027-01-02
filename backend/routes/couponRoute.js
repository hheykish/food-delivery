import express from 'express';
import authMiddleware from '../middleware/auth.js';
import adminAuth from '../middleware/adminAuth.js';
import rateLimit from '../middleware/rateLimit.js';
import { listCoupons, validateCoupon, adminListCoupons, createCoupon, updateCoupon, deleteCoupon } from '../controllers/couponController.js';

const couponRouter = express.Router();

// public: marketing list of active coupons
couponRouter.get("/list", listCoupons);
// customer: validate against their cart (auth required for eligibility)
couponRouter.post("/validate", authMiddleware, rateLimit({ windowMs: 60 * 1000, max: 30, key: 'coupon-validate' }), validateCoupon);
// admin management
couponRouter.get("/admin/list", adminAuth, adminListCoupons);
couponRouter.post("/admin/create", adminAuth, createCoupon);
couponRouter.put("/admin/:id", adminAuth, updateCoupon);
couponRouter.delete("/admin/:id", adminAuth, deleteCoupon);

export default couponRouter;
