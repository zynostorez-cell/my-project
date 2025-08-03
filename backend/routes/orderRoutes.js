const express = require('express');
const {
  placeOrder,
  getOrder,
  getOrdersByEmail,
  verifyPayment,
  getAllOrders
} = require('../controllers/orderController');

const router = express.Router();

// Order routes
router.post('/place-order', placeOrder);
router.get('/order/:id', getOrder);
router.get('/orders', getOrdersByEmail);
router.post('/verify-payment', verifyPayment);
router.get('/all-orders', getAllOrders); // Admin route

module.exports = router; 