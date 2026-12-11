const express = require('express');
const { optionalProtect } = require('../middleware/authMiddleware');
const { getAvailableCoupons, validateCoupon } = require('../controllers/couponController');

const router = express.Router();

router.get('/', optionalProtect, getAvailableCoupons);
router.post('/validate', optionalProtect, validateCoupon);

module.exports = router;
