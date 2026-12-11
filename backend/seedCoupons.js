require('dotenv').config();
const mongoose = require('mongoose');
const Coupon = require('./model/Coupon');

const STARTER_COUPONS = [
  {
    code: 'WELCOME10',
    description: '10% off orders above ₹999 (up to ₹500)',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 999,
    maxDiscountAmount: 500,
    isActive: true,
  },
  {
    code: 'NEST200',
    description: 'Flat ₹200 off orders above ₹1,499',
    discountType: 'flat',
    discountValue: 200,
    minOrderAmount: 1499,
    maxDiscountAmount: null,
    isActive: true,
  },
  {
    code: 'FESTIVE15',
    description: '15% off orders above ₹2,499 (up to ₹750)',
    discountType: 'percentage',
    discountValue: 15,
    minOrderAmount: 2499,
    maxDiscountAmount: 750,
    isActive: true,
  },
];

async function seedCoupons() {
  await mongoose.connect(process.env.MONGO_URI);
  let inserted = 0;

  for (const c of STARTER_COUPONS) {
    const existing = await Coupon.findOne({ code: c.code });
    if (!existing) {
      await Coupon.create(c);
      inserted += 1;
    }
  }

  const total = await Coupon.countDocuments({});
  console.log(`Coupon seed complete. Inserted: ${inserted}, Total coupons: ${total}`);
  await mongoose.disconnect();
}

seedCoupons().catch((err) => {
  console.error('Coupon seed failed:', err);
  process.exit(1);
});
