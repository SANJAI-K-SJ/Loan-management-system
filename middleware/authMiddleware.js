const jwt = require('jsonwebtoken');
const config = require('../config/config');
const { User } = require('../models');

async function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ error: 'No token provided' });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({ error: 'Token malformed' });
    }

    const token = parts[1];

    try {
        const decoded = jwt.verify(token, config.JWT_SECRET);
        const user = await User.findByPk(decoded.user_id, { raw: true });

        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }

        req.user = user;

        next();

    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}

module.exports = authMiddleware;
