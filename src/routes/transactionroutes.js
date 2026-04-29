const express = require('express');
const router = express.Router();
const {protect}=require('../middleware/protect.js');
const { sendMoney,getTransactions } = require('../controllers/transactionControllers.js');




router.post('/send',protect,sendMoney);
router.get('/history',protect,getTransactions );

module.exports = router;