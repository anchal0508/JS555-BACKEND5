
const router = require('express').Router();
const { createOrder, verifyPayment } = require('../controller/payment.controller');
const auth = require('../middleware/auth');
const validation = require('../middleware/formValidation');
const { createOrderSchema, verifyPaymentSchema } = require('../schemas/paymentSchema');

router.post('/create-order', auth, validation(createOrderSchema), createOrder);
router.post('/verify', auth, validation(verifyPaymentSchema), verifyPayment);

module.exports = router;
