import { test } from 'node:test';
import assert from 'node:assert/strict';
import { couponEligibilityError, computeCouponDiscount, DELIVERY_FEE } from '../utils/coupon.js';

const base = {
    code: 'TEST10', discountType: 'percentage', discountValue: 10,
    minOrderAmount: 199, maxDiscountAmount: 50, isActive: true,
    startsAt: new Date(Date.now() - 864e5), expiresAt: new Date(Date.now() + 864e5),
    maxTotalUsage: 0, perUserLimit: 1, firstOrderOnly: false, usedBy: [],
};
const ctx = { now: new Date(), paidOrderCount: 1, userCouponUsage: 0 };

test('eligible coupon passes', () => {
    assert.equal(couponEligibilityError(base, 300, ctx), null);
});

test('below minimum order is rejected with reason', () => {
    assert.match(couponEligibilityError(base, 100, ctx), /minimum order of ₹199/);
});

test('expired and inactive coupons are rejected', () => {
    assert.match(couponEligibilityError({ ...base, expiresAt: new Date(Date.now() - 1000) }, 300, { ...ctx, now: new Date() }), /expired/);
    assert.match(couponEligibilityError({ ...base, isActive: false }, 300, ctx), /not available/);
});

test('per-user limit and first-order restrictions are enforced', () => {
    assert.match(couponEligibilityError(base, 300, { ...ctx, userCouponUsage: 1 }), /already used/);
    assert.match(couponEligibilityError({ ...base, firstOrderOnly: true }, 300, ctx), /first orders only/);
    assert.equal(couponEligibilityError({ ...base, firstOrderOnly: true }, 300, { ...ctx, paidOrderCount: 0 }), null);
});

test('global usage limit is enforced', () => {
    const used = { ...base, maxTotalUsage: 1, usedBy: [{ userId: 'u1' }] };
    assert.match(couponEligibilityError(used, 300, ctx), /usage limit/);
});

test('percentage discount is capped', () => {
    const c = { ...base, discountType: 'percentage', discountValue: 20, maxDiscountAmount: 100 };
    assert.equal(computeCouponDiscount(c, 1000, DELIVERY_FEE, 1000).discountAmount, 100);
    assert.equal(computeCouponDiscount({ ...c, maxDiscountAmount: 0 }, 1000, DELIVERY_FEE, 1000).discountAmount, 200);
});

test('fixed and free-delivery discounts compute correctly', () => {
    assert.equal(computeCouponDiscount({ ...base, discountType: 'fixed', discountValue: 50, maxDiscountAmount: 50 }, 300, DELIVERY_FEE, 300).discountAmount, 50);
    const free = computeCouponDiscount({ ...base, discountType: 'free_delivery', discountValue: 0, maxDiscountAmount: 0 }, 200, DELIVERY_FEE, 200);
    assert.equal(free.deliveryDiscount, DELIVERY_FEE);
    assert.equal(free.discountAmount, 0);
});

test('discount never exceeds subtotal', () => {
    const c = { ...base, discountType: 'fixed', discountValue: 500, maxDiscountAmount: 0 };
    assert.equal(computeCouponDiscount(c, 120, DELIVERY_FEE, 120).discountAmount, 120);
});
