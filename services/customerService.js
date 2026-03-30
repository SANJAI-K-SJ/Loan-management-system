const { Customer, User } = require('../models');

class CustomerService {
    static async create({ userId, name, address, postal_code, mobile, email }) {
        if (!name || !address || !postal_code || !mobile || !email) {
            const error = new Error('All fields are required: name, address, postal_code, mobile, email');
            error.status = 400;
            throw error;
        }

        const customer = await Customer.create({ name, address, postal_code, mobile, email });
        await User.update({ customer_id: customer.customer_id }, { where: { user_id: userId } });

        return { customer_id: customer.customer_id, message: 'Customer created and linked to user successfully' };
    }

    static async getAll() {
        return Customer.findAll({ raw: true });
    }

    static async getById(customerId) {
        const customer = await Customer.findByPk(customerId, { raw: true });
        if (!customer) {
            const error = new Error('Customer not found');
            error.status = 404;
            throw error;
        }
        return customer;
    }

    static async getProfile(customerId) {
        return this.getById(customerId);
    }

    static async update(customerId, payload) {
        const existing = await Customer.findByPk(customerId);
        if (!existing) {
            const error = new Error('Customer not found');
            error.status = 404;
            throw error;
        }

        await Customer.update(payload, { where: { customer_id: customerId } });
        return { message: 'Customer updated successfully' };
    }

    static async delete(customerId) {
        const existing = await Customer.findByPk(customerId);
        if (!existing) {
            const error = new Error('Customer not found');
            error.status = 404;
            throw error;
        }

        await Customer.destroy({ where: { customer_id: customerId } });
        return { message: 'Customer deleted successfully' };
    }
}

module.exports = CustomerService;
