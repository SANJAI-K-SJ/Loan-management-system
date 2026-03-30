const express = require('express');
const router = express.Router();
const LoanController = require('../controllers/loanController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, LoanController.create);
router.get('/', authMiddleware, LoanController.getAll);
router.get('/my-loans', authMiddleware, LoanController.getByCustomerId);
router.get('/:id', authMiddleware, LoanController.getById);
router.get('/:id/schedule', authMiddleware, LoanController.getSchedule);

module.exports = router;
