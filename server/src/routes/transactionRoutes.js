const express = require('express');
const router = express.Router();
const { createTransaction, getTransactionsByDate } = require('../controllers/transactionController');

router.post('/', createTransaction);
router.get('/', getTransactionsByDate);

module.exports = router;
