const paymentService = require('../services/payment.service');
const { User, Order, sequelize } = require('../models');

const createOrder = async (req, res, next) => {
    try {
        const { planId } = req.body;
        const orderData = await paymentService.createRazorpayOrder(planId, req.user.id);

        // Database  PENDING order save  
        await Order.create({
            orderId: orderData.orderId,
            amount: orderData.amount,
            planId,
            status: 'PENDING',
            userId: req.user.id,
        });

        return res.status(201).json({ success: true, data: orderData });
    } catch (error) {
        next(error);
    }
};

const verifyPayment = async (req, res, next) => {
    const transaction = await sequelize.transaction();
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        const isValid = paymentService.verifyRazorpaySignature({
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
        });

        if (!isValid) {
            await transaction.rollback();
            return res.status(400).json({ success: false, message: 'Invalid payment signature' });
        }

        // 1. Order status PAID update 
        await Order.update(
            {
                paymentId: razorpay_payment_id,
                signature: razorpay_signature,
                status: 'PAID',
            },
            { where: { orderId: razorpay_order_id }, transaction }
        );

        await User.update(
            { role: 'PREMIUM' },
            { where: { id: req.user.id, role: 'USER' }, transaction }
        );

        await transaction.commit();
        return res.status(200).json({ success: true, message: 'Upgraded to Premium successfully!' });
    } catch (error) {
        await transaction.rollback();
        next(error);
    }
};

module.exports = { createOrder, verifyPayment };
