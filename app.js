const express = require('express');
const sequelize = require('./config/sequelize');
const initDB = require('./config/initdb');
require('./models');

const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const loanRoutes = require('./routes/loanRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
    res.send("Welcome to Loan Management System API");
});

app.use('/auth', authRoutes);
app.use('/customers', customerRoutes);
app.use('/loans', loanRoutes);
app.use('/payments', paymentRoutes);

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('Database connected successfully');
        await initDB();
        const port = process.env.PORT || 3000;
        app.listen(port, () => console.log(`Server running on port ${port}`));
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        process.exit(1);
    }
}

startServer();
