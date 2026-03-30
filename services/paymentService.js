const { Op } = require('sequelize');
const sequelize = require('../config/sequelize');
const { Loan, EMISchedule, Payment } = require('../models');
const config = require('../config/config');
const { calcEMI, roundCurrency, normalizeDate, addMonths } = require('./loanMath');

// ===============================
// PENALTY
// ===============================
function calculatePenalty(scheduledAmount, paymentDate, dueDate) {
    const normalizedPayment = normalizeDate(paymentDate);
    const normalizedDue = normalizeDate(dueDate);

    if (normalizedPayment <= normalizedDue) return 0;

    return roundCurrency(scheduledAmount * ((config.penalty_rate || 2) / 100));
}

// ===============================
// EMI CALC
// ===============================
function calculateAmortizedEMI(principal, annualRate, months) {
    if (months <= 0) return 0;

    if (Number(annualRate) === 0) {
        return Math.ceil(principal / months);
    }

    return calcEMI(principal, annualRate, months);
}

// ===============================
// REGENERATE SCHEDULE
// ===============================
async function regenerateSchedule(transaction, loanId, loan, principal, months, startDate) {

    if (principal <= 0 || months <= 0) return;

    const monthlyRate = loan.interest_rate / (12 * 100);
    const emi = calculateAmortizedEMI(principal, loan.interest_rate, months);

    let balance = principal;

    for (let i = 1; i <= months; i++) {

        const dueDate = addMonths(startDate, i);

        let interest = roundCurrency(balance * monthlyRate);
        let principalComponent = roundCurrency(emi - interest);

        if (i === months) {
            principalComponent = balance;
        }

        let closingBalance = roundCurrency(balance - principalComponent);

        if (closingBalance < 1) closingBalance = 0;

        await EMISchedule.create({
            loan_id: loanId,
            due_date: dueDate,
            emi_amount: roundCurrency(principalComponent + interest),
            principal: principalComponent,
            interest: interest,
            opening_balance: balance,
            closing_balance: closingBalance,
            status: 'PENDING',
            penalty_applied: false
        }, { transaction });

        balance = closingBalance;
    }
}

// ===============================
// PAYMENT SERVICE
// ===============================
class PaymentService {

    static async makePayment({ loan_id, amount_paid, payment_date, user }) {

        if (!loan_id || !amount_paid || !payment_date) {
            throw new Error('loan_id, amount_paid, payment_date required');
        }

        const paymentAmount = roundCurrency(amount_paid);
        if (paymentAmount <= 0) throw new Error('Invalid amount');

        return sequelize.transaction(async (transaction) => {

            const loanInstance = await Loan.findByPk(loan_id, {
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!loanInstance) throw new Error('Loan not found');

            const loan = loanInstance.get({ plain: true });

            if (loan.status === 'CLOSED') throw new Error('Loan closed');

            if (user.role === 'customer' && loan.customer_id !== user.customer_id) {
                throw new Error('Access denied');
            }

            // 🚫 ONLY ONE PAYMENT PER DAY
            const existingPayment = await Payment.findOne({
                where: {
                    loan_id,
                    payment_date
                },
                transaction
            });

            if (existingPayment) {
                throw new Error('Only one payment allowed per day');
            }

            // 1️⃣ FIRST CHECK PARTIAL EMI
            let emiInstance = await EMISchedule.findOne({
                where: {
                    loan_id,
                    status: 'PARTIAL'
                },
                order: [['due_date', 'ASC']],
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            // 2️⃣ IF NO PARTIAL → GET NEXT EMI
            if (!emiInstance) {
                emiInstance = await EMISchedule.findOne({
                    where: {
                        loan_id,
                        status: { [Op.in]: ['PENDING', 'OVERDUE'] }
                    },
                    order: [['due_date', 'ASC']],
                    transaction,
                    lock: transaction.LOCK.UPDATE
                });
            }

            if (!emiInstance) throw new Error('No pending EMI');

            const emi = emiInstance.get({ plain: true });

            let remainingBalance = roundCurrency(loan.remaining_principal);
            const interestDue = roundCurrency(emi.interest);
            let penalty = 0;
            if (emi.status !== 'PARTIAL') {
                penalty = calculatePenalty(emi.emi_amount, payment_date, emi.due_date);
            }
            const maxPayable = roundCurrency(
                remainingBalance + interestDue + penalty
            );

            //  BLOCK OVERPAYMENT
            if (paymentAmount > maxPayable) {
                throw new Error(
                    `Payment exceeds remaining loan amount. Max allowed: ${maxPayable}`
                );
            }

            let paymentLeft = paymentAmount;

            // ===============================
            // PAY INTEREST
            // ===============================
            let interestPaid = Math.min(paymentLeft, interestDue);
            paymentLeft -= interestPaid;

            // ===============================
            // PAY PRINCIPAL
            // ===============================
            let principalPaid = Math.min(paymentLeft, remainingBalance);
            paymentLeft -= principalPaid;

            let newRemainingBalance = roundCurrency(remainingBalance - principalPaid);

            // ===============================
            // SAVE PAYMENT
            // ===============================
            await Payment.create({
                loan_id,
                emi_id: emi.emi_id,
                payment_date,
                amount_paid: paymentAmount,
                principal_paid: principalPaid,
                interest_paid: interestPaid,
                penalty_paid: penalty,
                remaining_balance: newRemainingBalance,
                status: 'SUCCESS'
            }, { transaction });

            // ===============================
            // UPDATE EMI STATUS
            // ===============================
            const totalPaid = await Payment.sum('amount_paid', {
                where: {
                    loan_id,
                    emi_id: emi.emi_id
                },
                transaction
            }) || 0;

            const newTotal = roundCurrency(totalPaid + paymentAmount);

            if (newTotal >= emi.emi_amount) {
                await emiInstance.update({
                    status: 'PAID',
                    penalty_applied: penalty > 0
                }, { transaction });
            } else {
                await emiInstance.update({
                    status: 'PARTIAL'
                }, { transaction });
            }

            // ===============================
            // RE-AMORTIZATION (ONLY IF FULL EMI PAID)
            // ===============================

            // ONLY regenerate if EMI is fully PAID
            if (newTotal >= emi.emi_amount) {

                const remainingMonths = await EMISchedule.count({
                    where: {
                        loan_id,
                        status: { [Op.in]: ['PENDING', 'OVERDUE'] }
                    },
                    transaction
                });

                // DELETE FUTURE EMIs
                await EMISchedule.destroy({
                    where: {
                        loan_id,
                        status: { [Op.in]: ['PENDING', 'OVERDUE'] }
                    },
                    transaction
                });

                // CREATE NEW SCHEDULE
                if (newRemainingBalance > 0 && remainingMonths > 0) {
                    await regenerateSchedule(
                        transaction,
                        loan_id,
                        loan,
                        newRemainingBalance,
                        remainingMonths,
                        emi.due_date
                    );
                }
            }

            // ===============================
            // CLOSE LOAN
            // ===============================
            if (newRemainingBalance <= 0) {
                newRemainingBalance = 0;

                await loanInstance.update({
                    remaining_principal: 0,
                    status: 'CLOSED'
                }, { transaction });
            } else {
                await loanInstance.update({
                    remaining_principal: newRemainingBalance
                }, { transaction });
            }

            return {
                message: 'Payment successful',
                loan_id,
                emi_id: emi.emi_id,
                amount_paid: paymentAmount,
                principal_paid: principalPaid,
                interest_paid: interestPaid,
                penalty_applied: penalty,
                remaining_balance: newRemainingBalance
            };
        });
    }

    static async getPaymentsByLoan(loanId, user) {

        const loan = await Loan.findByPk(loanId, { raw: true });
        if (!loan) throw new Error('Loan not found');

        if (user.role === 'customer' && loan.customer_id !== user.customer_id) {
            throw new Error('Access denied');
        }

        return Payment.findAll({ where: { loan_id: loanId }, raw: true });
    }
}

module.exports = PaymentService;