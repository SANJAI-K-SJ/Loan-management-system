const LoanService = require('../services/loanService');

class LoanController {
    static async create(req, res) {
        try {
            const result = await LoanService.create(req.body);
            res.status(201).json(result);
        } catch (err) {
            res.status(err.status || 500).json({ error: err.message });
        }
    }

    static async getAll(req, res) {
        try {
            const loans = await LoanService.getAll();
            res.json(loans);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async getById(req, res) {
        try {
            const loan = await LoanService.getById(req.params.id);
            res.json(loan);
        } catch (err) {
            res.status(err.status || 500).json({ error: err.message });
        }
    }

    static async getByCustomerId(req, res) {
        try {
            const loans = await LoanService.getByCustomerId(req.user.customer_id);
            res.json(loans);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async getSchedule(req, res) {
        try {
            const schedule = await LoanService.getSchedule(req.params.id, req.user);
            res.json(schedule);
        } catch (err) {
            res.status(err.status || 500).json({ error: err.message });
        }
    }
}

module.exports = LoanController;
