const Product = require('../model/Product');
const Coupon = require('../model/Coupon');
const Order = require('../model/Order');

async function computeCouponDiscount(couponCode, subtotal, userId = null) {
  const normalizedCode = String(couponCode || '').trim().toUpperCase();
  if (!normalizedCode) {
    return { coupon: null, discountAmount: 0 };
  }

  const coupon = await Coupon.findOne({ code: normalizedCode });
  if (!coupon || !coupon.isActive) {
    const err = new Error('Invalid or inactive coupon code.');
    err.statusCode = 400;
    throw err;
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    const err = new Error(`Coupon ${coupon.code} has expired.`);
    err.statusCode = 400;
    throw err;
  }

  if (userId) {
    const userIdStr = userId.toString();
    const alreadyInUsedBy = (coupon.usedBy || []).some((id) => id.toString() === userIdStr);
    const alreadyInOrders = alreadyInUsedBy
      ? true
      : Boolean(await Order.exists({ user: userId, couponCode: coupon.code }));

    if (alreadyInOrders) {
      const err = new Error(
        `You have already used coupon ${coupon.code}. Each coupon can only be used once per account.`
      );
      err.statusCode = 400;
      throw err;
    }
  }

  if (subtotal < Number(coupon.minOrderAmount || 0)) {
    const err = new Error(
      `Minimum order of ₹${coupon.minOrderAmount} required to apply ${coupon.code}.`
    );
    err.statusCode = 400;
    throw err;
  }

  let discountAmount = 0;
  if (coupon.discountType === 'percentage') {
    discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
      discountAmount = coupon.maxDiscountAmount;
    }
  } else {
    discountAmount = Math.round(coupon.discountValue);
  }

  // Never let discount drop payable total below ₹1
  discountAmount = Math.min(discountAmount, Math.max(0, subtotal - 1));

  return {
    coupon: {
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount,
      maxDiscountAmount: coupon.maxDiscountAmount,
    },
    discountAmount,
  };
}

async function calculateCartPricing(rawItems, couponCode = null, userId = null) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    const err = new Error('Products are required.');
    err.statusCode = 400;
    throw err;
  }

  const normalizedProducts = [];
  let subtotal = 0;

  for (const item of rawItems) {
    const productId = item.product || item.productId || item._id;
    const quantity = Number(item.quantity);

    if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
      const err = new Error('Invalid product or quantity in cart.');
      err.statusCode = 400;
      throw err;
    }

    const dbProduct = await Product.findById(productId);
    if (!dbProduct) {
      const err = new Error(`Product not found: ${productId}`);
      err.statusCode = 404;
      throw err;
    }

    if (dbProduct.stock < quantity) {
      const err = new Error(
        `Insufficient stock for ${dbProduct.name}. Available: ${dbProduct.stock}`
      );
      err.statusCode = 400;
      throw err;
    }

    normalizedProducts.push({ product: dbProduct._id, quantity });
    subtotal += dbProduct.price * quantity;
  }

  const { coupon, discountAmount } = await computeCouponDiscount(couponCode, subtotal, userId);
  const finalTotal = Math.max(0, subtotal - discountAmount);

  return {
    normalizedProducts,
    subtotal,
    coupon,
    discountAmount,
    finalTotal,
  };
}

module.exports = {
  calculateCartPricing,
  computeCouponDiscount,
};
