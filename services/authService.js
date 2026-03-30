const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const config = require('../config/config');

class AuthService {
    static async register({ username, password }) {
        if (!username || !password) {
            const error = new Error('Username and password are required');
            error.status = 400;
            throw error;
        }

        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) {
            const error = new Error('Username already exists');
            error.status = 400;
            throw error;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            customer_id: null,
            username,
            password: hashedPassword,
            role: 'customer'
        });

        return { user_id: user.user_id, message: 'User registered successfully' };
    }
    static async refresh({ refreshToken }) {
        if (!refreshToken) {
            throw new Error('Refresh token required');
        }

        let decoded;

        try {
            decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET);
        } catch (err) {
            throw new Error('Invalid or expired refresh token');
        }

        const user = await User.findByPk(decoded.user_id);

        if (!user) {
            throw new Error('User not found');
        }

        // ✅ CHECK TOKEN MATCH
        if (user.refresh_token !== refreshToken) {
            throw new Error('Refresh token mismatch');
        }

        // 🔥 CREATE NEW ACCESS TOKEN
        const newAccessToken = jwt.sign(
            { user_id: user.user_id, role: user.role },
            config.JWT_SECRET,
            { expiresIn: config.ACCESS_TOKEN_EXPIRY }
        );

        // 🔥 ROTATE REFRESH TOKEN (IMPORTANT)
        const newRefreshToken = jwt.sign(
            { user_id: user.user_id },
            config.JWT_REFRESH_SECRET,
            { expiresIn: config.REFRESH_TOKEN_EXPIRY }
        );

        // 🔥 UPDATE DB
        await user.update({ refresh_token: newRefreshToken });

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        };
    }

    static async login({ username, password }) {
        if (!username || !password) {
            const error = new Error('Username and password are required');
            error.status = 400;
            throw error;
        }

        const user = await User.findOne({ where: { username } });
        if (!user) {
            const error = new Error('Invalid credentials');
            error.status = 401;
            throw error;
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            const error = new Error('Invalid credentials');
            error.status = 401;
            throw error;
        }

        let expiry;

        if (user.role === 'admin') {
            expiry = config.JWT_ADMIN_EXPIRES_IN;
        } else if (user.role === 'customer') {
            expiry = config.JWT_CUSTOMER_EXPIRES_IN;
        } else {
            expiry = config.JWT_DEFAULT_EXPIRES_IN;
        }

        const accessToken = jwt.sign(
        { user_id: user.user_id, role: user.role },
        config.JWT_SECRET,
        { expiresIn: config.ACCESS_TOKEN_EXPIRY }
    );

    const refreshToken = jwt.sign(
        { user_id: user.user_id },
        config.JWT_REFRESH_SECRET,
        { expiresIn: config.REFRESH_TOKEN_EXPIRY }
    );
        await user.update({ refresh_token: refreshToken });

        return {
            accessToken,
            refreshToken,
            user: {
                user_id: user.user_id,
                customer_id: user.customer_id,
                username: user.username,
                role: user.role
            }
        };
    }
    static async logout({ user }) {
        const dbUser = await User.findByPk(user.user_id);

        if (!dbUser) {
            throw new Error('User not found');
        }

        await dbUser.update({ refresh_token: null });

        return { message: 'Logged out successfully' };
    }
}

module.exports = AuthService;
