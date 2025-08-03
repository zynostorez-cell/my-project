const asyncHandler = require('../middleware/asyncHandler');
const { razorpay, verifyPayment } = require('../config/razorpay');
const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create Razorpay order
// @route   POST /api/order
// @access  Public
const createOrder = asyncHandler(async (req, res) => {
  const {
    items,
    user,
    shippingMethod = 'standard',
  } = req.body;

  // Validate required fields
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Items are required and must be an array',
    });
  }

  if (!user || !user.name || !user.email || !user.phone || !user.address) {
    return res.status(400).json({
      success: false,
      error: 'User information is required (name, email, phone, address)',
    });
  }

  // Calculate total amount and validate products
  let totalAmount = 0;
  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product with ID ${item.productId} not found`,
      });
    }

    if (!product.inStock) {
      return res.status(400).json({
        success: false,
        error: `Product ${product.name} is out of stock`,
      });
    }

    const itemTotal = product.price * item.quantity;
    totalAmount += itemTotal;

    orderItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      image: product.image,
    });
  }

  // Add shipping cost if applicable
  if (totalAmount < 500) {
    totalAmount += 50; // Shipping cost for orders under ₹500
  }

  // Create Razorpay order
  if (!razorpay) {
    return res.status(400).json({
      success: false,
      error: 'Payment gateway not configured. Please contact administrator.',
    });
  }

  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(totalAmount * 100), // Convert to paise
    currency: 'INR',
    receipt: `order_${Date.now()}`,
    notes: {
      shipping_method: shippingMethod,
    },
  });

  // Create order in database
  const order = await Order.create({
    user,
    items: orderItems,
    totalAmount,
    razorpayOrderId: razorpayOrder.id,
    shippingMethod,
  });

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: {
      order: {
        id: order._id,
        totalAmount: order.totalAmount,
        items: order.items,
        user: order.user,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
      },
      razorpay: {
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        key: process.env.RAZORPAY_KEY_ID,
      },
    },
  });
});

// @desc    Verify payment
// @route   POST /api/verify
// @access  Public
const verifyPaymentSignature = asyncHandler(async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body;

  // Validate required fields
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({
      success: false,
      error: 'All payment verification parameters are required',
    });
  }

  // Verify payment signature
  const isAuthentic = verifyPayment(
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  );

  if (!isAuthentic) {
    return res.status(400).json({
      success: false,
      error: 'Payment verification failed',
    });
  }

  // Find and update order
  const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });

  if (!order) {
    return res.status(404).json({
      success: false,
      error: 'Order not found',
    });
  }

  // Update order with payment details
  order.razorpayPaymentId = razorpay_payment_id;
  order.paymentStatus = 'completed';
  order.orderStatus = 'confirmed';
  await order.save();

  res.status(200).json({
    success: true,
    message: 'Payment verified successfully',
    data: {
      orderId: order._id,
      paymentId: razorpay_payment_id,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
    },
  });
});

// @desc    Get order by ID
// @route   GET /api/order/:id
// @access  Public
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      success: false,
      error: 'Order not found',
    });
  }

  res.status(200).json({
    success: true,
    data: order,
  });
});

// @desc    Get orders by email
// @route   GET /api/orders
// @access  Public
const getOrdersByEmail = asyncHandler(async (req, res) => {
  const { email } = req.query;

  if (!email) {
    return res.status(400).json({
      success: false,
      error: 'Email is required',
    });
  }

  const orders = await Order.find({ 'user.email': email }, { createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

module.exports = {
  createOrder,
  verifyPaymentSignature,
  getOrder,
  getOrdersByEmail,
}; 