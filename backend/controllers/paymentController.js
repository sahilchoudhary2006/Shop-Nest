const Razorpay = require("razorpay");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { calculateCartPricing } = require("../utils/calculateOrderPricing");
require("dotenv").config();

const createOrder = async (req, res) => {
    try {
        const { products, couponCode } = req.body || {};

        const pricing = await calculateCartPricing(products, couponCode, req.user._id);
        const amountInPaise = Math.round(pricing.finalTotal * 100);
        if (amountInPaise <= 0) {
            return res.status(400).json({ message: "Order total must be greater than zero" });
        }

        const keyId = process.env.RAZORPAY_KEY_ID;
        const keySecret = process.env.RAZORPAY_KEY_SECRET;
        if (!keyId || !keySecret || keyId.includes("your_") || keySecret.includes("your_")) {
            return res.status(500).json({
                message: "Razorpay API keys are not configured in backend/.env.",
            });
        }

        const instance = new Razorpay({
            key_id: keyId,
            key_secret: keySecret,
        });

        const options = {
            amount: amountInPaise,
            currency: "INR",
            receipt: crypto.randomBytes(10).toString("hex"),
        };

        const order = await instance.orders.create(options);
        return res.status(200).json({
            ...order,
            keyId: process.env.RAZORPAY_KEY_ID,
            calculatedTotal: pricing.finalTotal,
            subtotal: pricing.subtotal,
            discountAmount: pricing.discountAmount,
            couponCode: pricing.coupon?.code || null,
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        console.error("Error creating Razorpay order:", error);
        return res.status(500).json({ message: "Failed to initiate payment order" });
    }
};

const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ message: "Missing Razorpay payment verification fields" });
        }

        const body = `${razorpay_order_id}|${razorpay_payment_id}`;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest("hex");

        if (expectedSignature === razorpay_signature) {
            const verificationToken = jwt.sign(
                {
                    userId: req.user._id.toString(),
                    razorpay_order_id,
                    razorpay_payment_id,
                },
                process.env.JWT_SECRET,
                { expiresIn: "15m" }
            );

            return res.status(200).json({
                message: "Payment verified successfully",
                verified: true,
                paymentId: razorpay_payment_id,
                verificationToken,
            });
        }

        return res.status(400).json({ message: "Invalid signature", verified: false });
    } catch (error) {
        console.error("Error occurred while verifying payment:", error);
        return res.status(500).json({ message: "Server error" });
    }
};


module.exports = {
    createOrder,
    verifyPayment
}