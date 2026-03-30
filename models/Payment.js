const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/sequelize');

class Payment extends Model {}

Payment.init(
    {
        payment_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        loan_id: {
            type: DataTypes.INTEGER
        },
        emi_id: {
            type: DataTypes.INTEGER
        },
        payment_date: {
            type: DataTypes.DATEONLY
        },
        amount_paid: {
            type: DataTypes.DECIMAL(10, 2)
        },
        principal_paid: {
            type: DataTypes.DECIMAL(10, 2)
        },
        interest_paid: {
            type: DataTypes.DECIMAL(10, 2)
        },
        remaining_balance: {
            type: DataTypes.DECIMAL(10, 2)
        },
        penalty_paid: {
            type: DataTypes.DECIMAL(10, 2),
            defaultValue: 0
        },
        status: {
            type: DataTypes.STRING(20),
            defaultValue: 'SUCCESS'
        }
    },
    {
        sequelize,
        modelName: 'Payment',
        tableName: 'payments',
        timestamps: false
    }
);

module.exports = Payment;
