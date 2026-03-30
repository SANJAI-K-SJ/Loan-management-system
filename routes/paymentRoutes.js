const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/paymentController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, PaymentController.makePayment);
router.get('/:id', authMiddleware, PaymentController.getPaymentsByLoan);

module.exports = router;
