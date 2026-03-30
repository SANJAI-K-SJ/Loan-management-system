const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/sequelize');

class Loan extends Model {}

Loan.init(
    {
        loan_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        customer_id: {
            type: DataTypes.INTEGER
        },
        loan_amount: {
            type: DataTypes.DECIMAL(10, 2)
        },
        interest_rate: {
            type: DataTypes.DECIMAL(5, 2)
        },
        tenure_months: {
            type: DataTypes.INTEGER
        },
        emi_amount: {
            type: DataTypes.DECIMAL(10, 2)
        },
        remaining_principal: {
            type: DataTypes.DECIMAL(10, 2)
        },
        start_date: {
            type: DataTypes.DATEONLY
        },
        end_date: {
            type: DataTypes.DATE
        },
        status: {
            type: DataTypes.STRING(20),
            defaultValue: 'ACTIVE'
        }
    },
    {
        sequelize,
        modelName: 'Loan',
        tableName: 'loans',
        timestamps: false
    }
);

module.exports = Loan;
