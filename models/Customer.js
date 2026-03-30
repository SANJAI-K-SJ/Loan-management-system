const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/sequelize');

class Customer extends Model {}

Customer.init(
    {
        customer_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING(100)
        },
        address: {
            type: DataTypes.TEXT
        },
        postal_code: {
            type: DataTypes.STRING(10)
        },
        mobile: {
            type: DataTypes.STRING(15)
        },
        email: {
            type: DataTypes.STRING(100)
        }
    },
    {
        sequelize,
        modelName: 'Customer',
        tableName: 'customers',
        timestamps: false
    }
);

module.exports = Customer;
