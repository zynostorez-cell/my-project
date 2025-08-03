const express = require('express');
const {
  createOrder,
  verifyPaymentSignature,
  getOrder,
  getOrdersByEmail,
} = require('../controllers/paymentController');

const router = express.Router();

// Payment routes
router.post('/order', createOrder);
router.post('/verify', verifyPaymentSignature);
router.get('/order/:id', getOrder);
router.get('/orders', getOrdersByEmail);

module.exports = router; 