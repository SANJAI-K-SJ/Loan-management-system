const sequelize = require('../config/sequelize');
const { Loan, EMISchedule } = require('../models');
const { calcEMI } = require('./loanMath');

async function generateSchedule(transaction, loan_id, P, rate, months, start_date) {
    const R = rate / (12 * 100);
    const emi = calcEMI(P, rate, months);

    let balance = P;
    const date = new Date(start_date);

    for (let i = 1; i <= months; i++) {
        let interest = balance * R;
        let principal = emi - interest;

        if (i === months) {
            principal = balance;
            interest = emi - principal;
            if (interest < 0) interest = 0;
        }

        if (principal > balance) principal = balance;

        let closing = parseFloat((balance - principal).toFixed(2));

        if (closing < 0.5) {
            closing = 0;
            principal = balance;
        }

        const due = new Date(date);
        due.setMonth(due.getMonth() + i);

        await EMISchedule.create({
            loan_id,
            due_date: due,
            emi_amount: emi,
            principal: parseFloat(principal.toFixed(2)),
            interest: parseFloat(interest.toFixed(2)),
            opening_balance: parseFloat(balance.toFixed(2)),
            closing_balance: parseFloat(closing.toFixed(2))
        }, { transaction });

        balance = closing;
    }
}

class LoanService {
    static async create(payload) {
        const { customer_id, loan_amount, interest_rate, tenure_months, start_date } = payload;

        if (!customer_id || !loan_amount || !interest_rate || !tenure_months || !start_date) {
            const error = new Error('All fields are required');
            error.status = 400;
            throw error;
        }

        return sequelize.transaction(async (transaction) => {
            const emi = calcEMI(loan_amount, interest_rate, tenure_months);

            const loan = await Loan.create({
                customer_id,
                loan_amount,
                interest_rate,
                tenure_months,
                emi_amount: emi,
                remaining_principal: loan_amount,
                start_date
            }, { transaction });

            await generateSchedule(transaction, loan.loan_id, loan_amount, interest_rate, tenure_months, start_date);

            const endDate = await EMISchedule.max('due_date', {
                where: { loan_id: loan.loan_id },
                transaction
            });

            await loan.update({ end_date: endDate }, { transaction });

            return { loan_id: loan.loan_id, emi };
        });
    }

    static async getAll() {
        return Loan.findAll({ raw: true });
    }

    static async getById(loanId) {
        const loan = await Loan.findByPk(loanId, { raw: true });
        if (!loan) {
            const error = new Error('Loan not found');
            error.status = 404;
            throw error;
        }
        return loan;
    }

    static async getByCustomerId(customerId) {
        return Loan.findAll({ where: { customer_id: customerId }, raw: true });
    }

    static async getSchedule(loanId, user) {
        const loan = await Loan.findByPk(loanId, { raw: true });

        if (!loan) {
            const error = new Error('Loan not found');
            error.status = 404;
            throw error;
        }

        if (user.role === 'customer' && loan.customer_id !== user.customer_id) {
            const error = new Error('Access denied');
            error.status = 403;
            throw error;
        }

        return EMISchedule.findAll({
            where: { loan_id: loanId },
            raw: true
        });
    }
}

module.exports = LoanService;
