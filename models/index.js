const sequelize = require('../config/sequelize');
const User = require('./User');
const Customer = require('./Customer');
const Loan = require('./Loan');
const EMISchedule = require('./EMISchedule');
const Payment = require('./Payment');

Customer.hasOne(User, { foreignKey: 'customer_id' });
User.belongsTo(Customer, { foreignKey: 'customer_id' });

Customer.hasMany(Loan, { foreignKey: 'customer_id' });
Loan.belongsTo(Customer, { foreignKey: 'customer_id' });

Loan.hasMany(EMISchedule, { foreignKey: 'loan_id' });
EMISchedule.belongsTo(Loan, { foreignKey: 'loan_id' });

Loan.hasMany(Payment, { foreignKey: 'loan_id' });
Payment.belongsTo(Loan, { foreignKey: 'loan_id' });

EMISchedule.hasMany(Payment, { foreignKey: 'emi_id' });
Payment.belongsTo(EMISchedule, { foreignKey: 'emi_id' });

module.exports = {
    sequelize,
    User,
    Customer,
    Loan,
    EMISchedule,
    Payment
};
