const Coupon = require('../model/Coupon');
const Order = require('../model/Order');
const { calculateCartPricing } = require('../utils/calculateOrderPricing');

const getAvailableCoupons = async (req, res) => {
  try {
    const now = new Date();
    const coupons = await Coupon.find({
      isActive: true,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
    })
      .select('code description discountType discountValue minOrderAmount maxDiscountAmount usedBy')
      .sort({ minOrderAmount: 1 });

    let usedCodesFromOrders = new Set();
    if (req.user?._id) {
      const userOrdersWithCoupon = await Order.find({
        user: req.user._id,
        couponCode: { $ne: null },
      }).select('couponCode');
      usedCodesFromOrders = new Set(userOrdersWithCoupon.map((o) => o.couponCode));
    }

    const userIdStr = req.user?._id?.toString();
    const result = coupons.map((c) => {
      const usedInList = userIdStr
        ? (c.usedBy || []).some((id) => id.toString() === userIdStr)
        : false;
      const alreadyUsed = Boolean(usedInList || usedCodesFromOrders.has(c.code));

      return {
        _id: c._id,
        code: c.code,
        description: c.description,
        discountType: c.discountType,
        discountValue: c.discountValue,
        minOrderAmount: c.minOrderAmount,
        maxDiscountAmount: c.maxDiscountAmount,
        alreadyUsed,
      };
    });

    return res.json(result);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load available coupons' });
  }
};

const validateCoupon = async (req, res) => {
  try {
    const { code, products } = req.body || {};
    if (!code || !String(code).trim()) {
      return res.status(400).json({ message: 'Please enter a coupon code.' });
    }

    const pricing = await calculateCartPricing(products, code, req.user?._id || null);
    return res.json({
      valid: true,
      coupon: pricing.coupon,
      subtotal: pricing.subtotal,
      discountAmount: pricing.discountAmount,
      finalTotal: pricing.finalTotal,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ message: error.message || 'Coupon validation failed' });
  }
};

module.exports = {
  getAvailableCoupons,
  validateCoupon,
};
