const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/sequelize');

class EMISchedule extends Model {}

EMISchedule.init(
    {
        emi_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        loan_id: {
            type: DataTypes.INTEGER
        },
        due_date: {
            type: DataTypes.DATE
        },
        emi_amount: {
            type: DataTypes.DECIMAL(10, 2)
        },
        principal: {
            type: DataTypes.DECIMAL(10, 2)
        },
        interest: {
            type: DataTypes.DECIMAL(10, 2)
        },
        opening_balance: {
            type: DataTypes.DECIMAL(10, 2)
        },
        closing_balance: {
            type: DataTypes.DECIMAL(10, 2)
        },
        status: {
            type: DataTypes.STRING(20),
            defaultValue: 'PENDING'
        },
        penalty_applied: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        }
    },
    {
        sequelize,
        modelName: 'EMISchedule',
        tableName: 'emi_schedule',
        timestamps: false
    }
);

module.exports = EMISchedule;
