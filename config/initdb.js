const sequelize = require('./sequelize.js'); // Ensure this path is correct

async function initDB() {
    try {
        // 1. Create the database if it doesn't exist
        await sequelize.query(`CREATE DATABASE IF NOT EXISTS loan_system`);
        
        // 2. Switch to the database context
        await sequelize.query(`USE loan_system`);

        // 3. Create Tables
        await sequelize.query(`
        CREATE TABLE IF NOT EXISTS customers (
            customer_id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100),
            address TEXT,
            postal_code VARCHAR(10),
            mobile VARCHAR(15),
            email VARCHAR(100)
        )`);

        await sequelize.query(`
        CREATE TABLE IF NOT EXISTS users (
            user_id INT AUTO_INCREMENT PRIMARY KEY,
            customer_id INT NULL,
            username VARCHAR(50) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(20) DEFAULT 'customer',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            refresh_token TEXT,
            FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
        )`);

        await sequelize.query(`
        CREATE TABLE IF NOT EXISTS loans (
            loan_id INT AUTO_INCREMENT PRIMARY KEY,
            customer_id INT,
            loan_amount DECIMAL(10,2),
            interest_rate DECIMAL(5,2),
            tenure_months INT,
            emi_amount DECIMAL(10,2),
            remaining_principal DECIMAL(10,2),
            start_date DATE,
            end_date DATE,
            status VARCHAR(20) DEFAULT 'ACTIVE',
            FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
        )`);

        await sequelize.query(`
        CREATE TABLE IF NOT EXISTS emi_schedule (
            emi_id INT AUTO_INCREMENT PRIMARY KEY,
            loan_id INT,
            due_date DATETIME,
            emi_amount DECIMAL(10,2),
            principal DECIMAL(10,2),
            interest DECIMAL(10,2),
            opening_balance DECIMAL(10,2),
            closing_balance DECIMAL(10,2),
            status VARCHAR(20) DEFAULT 'PENDING',
            penalty_applied BOOLEAN DEFAULT FALSE,
            FOREIGN KEY (loan_id) REFERENCES loans(loan_id)
        )`);

        await sequelize.query(`
        CREATE TABLE IF NOT EXISTS payments (
            payment_id INT AUTO_INCREMENT PRIMARY KEY,
            loan_id INT,
            emi_id INT,
            payment_date DATE,
            amount_paid DECIMAL(10,2),
            principal_paid DECIMAL(10,2),
            interest_paid DECIMAL(10,2),
            remaining_balance DECIMAL(10,2),
            penalty_paid DECIMAL(10,2) DEFAULT 0.00,
            status VARCHAR(20) DEFAULT 'SUCCESS',
            FOREIGN KEY (loan_id) REFERENCES loans(loan_id),
            FOREIGN KEY (emi_id) REFERENCES emi_schedule(emi_id)
        )`);

        console.log("✅ Database and Tables are ready.");

    } catch (err) {
        console.error("❌ Database Initialization Error:", err);
        throw err; // Important: allow the error to bubble up to app.js
    }
}

module.exports = initDB;