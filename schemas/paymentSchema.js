const { z } = require('zod');

// 1. Order Create karte waqt planId validate karne ke liye
const createOrderSchema = z.object({
  planId: z.enum(['PREMIUM_MONTHLY', 'PREMIUM_LIFETIME'], {
    required_error: 'Plan ID is required',
    invalid_type_error: 'Invalid plan selected',
  }),
});

// 2. Razorpay Checkout ke baad signature aur IDs validate karne ke liye
const verifyPaymentSchema = z.object({
  razorpay_order_id: z
    .string({ required_error: 'Order ID is required' })
    .min(1, 'Order ID cannot be empty'),
  razorpay_payment_id: z
    .string({ required_error: 'Payment ID is required' })
    .min(1, 'Payment ID cannot be empty'),
  razorpay_signature: z
    .string({ required_error: 'Signature is required' })
    .min(1, 'Signature cannot be empty'),
});

module.exports = {
  createOrderSchema,
  verifyPaymentSchema,
};
