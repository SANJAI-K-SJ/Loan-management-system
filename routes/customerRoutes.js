const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/customerController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, CustomerController.create);
router.get('/', authMiddleware, CustomerController.getAll);
router.get('/profile', authMiddleware, CustomerController.getProfile);
router.get('/:id', authMiddleware, CustomerController.getById);
router.put('/:id', authMiddleware, CustomerController.update);
router.delete('/:id', authMiddleware, CustomerController.delete);

module.exports = router;
