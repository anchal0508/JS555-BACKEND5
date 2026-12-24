const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Backend par hi asli price lock rakhein (Security Best Practice)
const PLANS = {
  PREMIUM_MONTHLY: { amount: 19900, currency: 'INR' },  // ₹199
  PREMIUM_LIFETIME: { amount: 49900, currency: 'INR' }, // ₹499
};

const createRazorpayOrder = async (planId, userId) => {
  const plan = PLANS[planId];
  if (!plan) {
    throw new Error('Invalid plan selected');
  }

  const order = await razorpayInstance.orders.create({
    amount: plan.amount,
    currency: plan.currency,
    receipt: `rcpt_${userId}_${Date.now()}`,
  });

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  };
};

const verifyRazorpaySignature = ({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) => {
  const body = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  return expectedSignature === razorpay_signature;
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpaySignature,
};
