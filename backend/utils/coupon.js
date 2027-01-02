// Pure coupon eligibility + discount math (unit-tested in tests/coupon.test.js).
// ctx: { now, paidOrderCount, userCouponUsage, eligibleSubtotal, deliveryFee }

export const DELIVERY_FEE = 59;

export function couponEligibilityError(coupon, subtotal, ctx) {
    const { now, paidOrderCount = 0, userCouponUsage = 0 } = ctx;
    if (!coupon || !coupon.isActive) return 'This coupon is not available';
    if (coupon.startsAt && now < new Date(coupon.startsAt)) return 'This coupon is not active yet';
    if (coupon.expiresAt && now > new Date(coupon.expiresAt)) return 'This coupon has expired';
    if (subtotal < (coupon.minOrderAmount || 0)) {
        return `This coupon needs a minimum order of ₹${coupon.minOrderAmount}`;
    }
    if (coupon.maxTotalUsage > 0 && (coupon.usedBy?.length || 0) >= coupon.maxTotalUsage) {
        return 'This coupon has reached its usage limit';
    }
    if (coupon.perUserLimit > 0 && userCouponUsage >= coupon.perUserLimit) {
        return 'You have already used this coupon';
    }
    if (coupon.firstOrderOnly && paidOrderCount > 0) {
        return 'This coupon is for first orders only';
    }
    return null;
}

// Returns { discountAmount, deliveryDiscount } — server is the only authority.
export function computeCouponDiscount(coupon, eligibleSubtotal, deliveryFee, subtotal) {
    let discountAmount = 0;
    let deliveryDiscount = 0;
    if (coupon.discountType === 'percentage') {
        discountAmount = Math.round((eligibleSubtotal * coupon.discountValue) / 100);
    } else if (coupon.discountType === 'fixed') {
        discountAmount = coupon.discountValue;
    } else if (coupon.discountType === 'free_delivery') {
        deliveryDiscount = deliveryFee;
    }
    if (coupon.maxDiscountAmount > 0 && discountAmount > coupon.maxDiscountAmount) {
        discountAmount = coupon.maxDiscountAmount;
    }
    discountAmount = Math.max(0, Math.min(discountAmount, subtotal));
    return { discountAmount, deliveryDiscount };
}
