const jwt = require("jsonwebtoken");
const Order = require("../model/Order");
const Product = require("../model/Product");
const Coupon = require("../model/Coupon");
const sendEmail = require("../utils/sendEmail");
const { calculateCartPricing } = require("../utils/calculateOrderPricing");

const ALLOWED_STATUSES = ["Pending", "Shipped", "Delivered"];

const createOrder = async (req, res) => {
  try {
    const { products, items, address, paymentId, verificationToken, couponCode } = req.body || {};
    const rawItems = Array.isArray(products) ? products : items;

    if (!Array.isArray(rawItems) || rawItems.length === 0 || !address || !paymentId) {
      return res.status(400).json({ message: "Invalid order data" });
    }

    const requiredAddressFields = ["fullName", "street", "city", "state", "postalCode", "country"];
    for (const field of requiredAddressFields) {
      if (!address[field] || !String(address[field]).trim()) {
        return res.status(400).json({ message: `Address field '${field}' is required` });
      }
    }

    if (!verificationToken) {
      return res.status(400).json({ message: "Payment verification token is required" });
    }

    let decodedVerification;
    try {
      decodedVerification = jwt.verify(verificationToken, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(400).json({ message: "Invalid or expired payment verification" });
    }

    if (
      decodedVerification.userId !== req.user._id.toString() ||
      decodedVerification.razorpay_payment_id !== paymentId
    ) {
      return res.status(403).json({ message: "Payment verification mismatch" });
    }

    const pricing = await calculateCartPricing(rawItems, couponCode, req.user._id);
    const { normalizedProducts, finalTotal: serverTotalPrice, coupon, discountAmount } = pricing;

    // Atomically reserve single-use coupon for this user before decrementing stock
    let reservedCouponCode = null;
    if (coupon?.code) {
      const reserved = await Coupon.findOneAndUpdate(
        { code: coupon.code, usedBy: { $ne: req.user._id } },
        { $addToSet: { usedBy: req.user._id } },
        { new: true }
      );
      if (!reserved) {
        return res.status(400).json({
          message: `You have already used coupon ${coupon.code}. Each coupon can only be used once per account.`,
        });
      }
      reservedCouponCode = coupon.code;
    }

    const decremented = [];
    for (const item of normalizedProducts) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updated) {
        for (const rollback of decremented) {
          await Product.findByIdAndUpdate(rollback.product, { $inc: { stock: rollback.quantity } });
        }
        if (reservedCouponCode) {
          await Coupon.updateOne({ code: reservedCouponCode }, { $pull: { usedBy: req.user._id } });
        }
        return res.status(409).json({ message: "Product stock changed during checkout. Please try again." });
      }
      decremented.push(item);
    }

    const order = new Order({
      user: req.user._id,
      products: normalizedProducts,
      totalPrice: serverTotalPrice,
      couponCode: coupon?.code || null,
      discountAmount,
      address,
      paymentId,
    });

    try {
      await order.save();
    } catch (saveErr) {
      for (const rollback of decremented) {
        await Product.findByIdAndUpdate(rollback.product, { $inc: { stock: rollback.quantity } });
      }
      if (reservedCouponCode) {
        await Coupon.updateOne({ code: reservedCouponCode }, { $pull: { usedBy: req.user._id } });
      }
      throw saveErr;
    }
    // Send confirmation email asynchronously so SMTP issues never block order completion
    sendEmail(
      req.user.email,
      "ShopNest Order Confirmation",
      `Your order has been placed successfully. Order ID: ${order._id}. Total Paid: INR ${serverTotalPrice}`
    ).catch(() => {});

    return res.status(201).json({ message: "Order created successfully", order });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    console.error("Error creating order:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

const myOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("products.product", "name price imageUrl category")
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching orders" });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user", "name email")
      .populate("products.product", "name price imageUrl category")
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching orders" });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(", ")}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save();
    return res.json({ message: "Order status updated", order });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Order not found" });
    }
    return res.status(500).json({ message: "Error updating order status" });
  }
};

module.exports = {
  createOrder,
  myOrders,
  getOrders,
  updateOrderStatus,
};
