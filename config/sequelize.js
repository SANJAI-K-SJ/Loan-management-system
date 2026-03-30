const { Sequelize } = require('sequelize');

// Passing everything in one object tells Sequelize exactly what's what
const sequelize = new Sequelize({
    host: '127.0.0.1',
    database: 'loan_system',
    dialect: 'mysql',
    username: 'root',
    password: 'Sanjai@321',
    logging: false
});

module.exports = sequelize;