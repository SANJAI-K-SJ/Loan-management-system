const PaymentService = require('../services/paymentService');

class PaymentController {
    static async makePayment(req, res) {
        try {
            const result = await PaymentService.makePayment({
                ...req.body,
                user: req.user
            });
            res.status(201).json(result);
        } catch (err) {
            res.status(err.status || 500).json({ error: err.message });
        }
    }

    static async getPaymentsByLoan(req, res) {
        try {
            const payments = await PaymentService.getPaymentsByLoan(req.params.id, req.user);
            res.json(payments);
        } catch (err) {
            res.status(err.status || 500).json({ error: err.message });
        }
    }
}

module.exports = PaymentController;
