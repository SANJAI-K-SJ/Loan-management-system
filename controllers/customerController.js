const CustomerService = require('../services/customerService');

class CustomerController {
    static async create(req, res) {
        try {
            const result = await CustomerService.create({
                userId: req.user.user_id,
                ...req.body
            });
            res.status(201).json(result);
        } catch (err) {
            res.status(err.status || 500).json({ error: err.message });
        }
    }

    static async getAll(req, res) {
        try {
            const customers = await CustomerService.getAll();
            res.json(customers);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async getById(req, res) {
        try {
            const customer = await CustomerService.getById(req.params.id);
            res.json(customer);
        } catch (err) {
            res.status(err.status || 500).json({ error: err.message });
        }
    }

    static async getProfile(req, res) {
        try {
            const customer = await CustomerService.getProfile(req.user.customer_id);
            res.json(customer);
        } catch (err) {
            res.status(err.status || 500).json({ error: err.message });
        }
    }

    static async update(req, res) {
        try {
            const result = await CustomerService.update(req.params.id, req.body);
            res.json(result);
        } catch (err) {
            res.status(err.status || 500).json({ error: err.message });
        }
    }

    static async delete(req, res) {
        try {
            const result = await CustomerService.delete(req.params.id);
            res.json(result);
        } catch (err) {
            res.status(err.status || 500).json({ error: err.message });
        }
    }
}

module.exports = CustomerController;
