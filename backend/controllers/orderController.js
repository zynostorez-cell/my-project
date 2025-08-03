const pool = require('../config/db');
const { razorpay, verifyPayment } = require('../config/razorpay');

// Place a new order
const placeOrder = async (req, res) => {
  const { name, email, phone, address, productId, quantity } = req.body;

  try {
    // Validate required fields
    if (!name || !email || !phone || !address || !productId || !quantity) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required: name, email, phone, address, productId, quantity'
      });
    }

    // Validate quantity
    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Quantity must be greater than 0'
      });
    }

    // Get product details
    const [productResult] = await pool.query(
      'SELECT * FROM products WHERE id = ?',
      [productId]
    );

    if (productResult.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    const product = productResult[0];

    // Check stock availability
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        error: `Insufficient stock. Available: ${product.stock}, Requested: ${quantity}`
      });
    }

    // Calculate total price
    const total_price = product.price * quantity;

    // Start transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Check if customer already exists
      let [customerResult] = await connection.query(
        'SELECT id FROM customers WHERE email = ?',
        [email]
      );

      let customer_id;

      if (customerResult.length > 0) {
        // Customer exists, update their information
        customer_id = customerResult[0].id;
        await connection.query(
          'UPDATE customers SET name = ?, phone = ?, address = ?, updatedAt = NOW() WHERE id = ?',
          [name, phone, address, customer_id]
        );
      } else {
        // Create new customer
        const [newCustomerResult] = await connection.query(
          'INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)',
          [name, email, phone, address]
        );
        customer_id = newCustomerResult.insertId;
      }

      // Create Razorpay order
      let razorpayOrderId = null;
      if (razorpay) {
        const razorpayOrder = await razorpay.orders.create({
          amount: Math.round(total_price * 100), // Convert to paise
          currency: 'INR',
          receipt: `order_${Date.now()}`,
          notes: {
            customer_id: customer_id.toString(),
            product_id: productId.toString(),
            quantity: quantity.toString()
          },
        });
        razorpayOrderId = razorpayOrder.id;
      }

      // Insert order
      const [orderResult] = await connection.query(
        'INSERT INTO orders (customer_id, product_id, quantity, total_price, razorpayOrderId) VALUES (?, ?, ?, ?, ?)',
        [customer_id, productId, quantity, total_price, razorpayOrderId]
      );

      // Update product stock
      await connection.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [quantity, productId]
      );

      // Commit transaction
      await connection.commit();

      res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        data: {
          orderId: orderResult.insertId,
          customerId: customer_id,
          productId: productId,
          quantity: quantity,
          totalPrice: total_price,
          razorpayOrderId: razorpayOrderId,
          product: {
            name: product.name,
            price: product.price
          }
        }
      });

    } catch (error) {
      // Rollback transaction on error
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Order placement error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to place order',
      details: error.message
    });
  }
};

// Get order by ID
const getOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const [orderResult] = await pool.query(`
      SELECT 
        o.*,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        c.address as customer_address,
        p.name as product_name,
        p.price as product_price,
        p.image as product_image
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN products p ON o.product_id = p.id
      WHERE o.id = ?
    `, [id]);

    if (orderResult.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: orderResult[0]
    });

  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get order',
      details: error.message
    });
  }
};

// Get orders by customer email
const getOrdersByEmail = async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required'
      });
    }

    const [ordersResult] = await pool.query(`
      SELECT 
        o.*,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        c.address as customer_address,
        p.name as product_name,
        p.price as product_price,
        p.image as product_image
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN products p ON o.product_id = p.id
      WHERE c.email = ?
      ORDER BY o.order_date DESC
    `, [email]);

    res.json({
      success: true,
      count: ordersResult.length,
      data: ordersResult
    });

  } catch (error) {
    console.error('Get orders by email error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get orders',
      details: error.message
    });
  }
};

// Verify payment
const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    // Validate required fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        error: 'All payment verification parameters are required'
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
        error: 'Payment verification failed'
      });
    }

    // Update order with payment details
    const [result] = await pool.query(
      `UPDATE orders 
       SET razorpayPaymentId = ?, paymentStatus = 'completed', orderStatus = 'confirmed'
       WHERE razorpayOrderId = ?`,
      [razorpay_payment_id, razorpay_order_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    res.json({
      success: true,
      message: 'Payment verified successfully',
      data: {
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id
      }
    });

  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to verify payment',
      details: error.message
    });
  }
};

// Get all orders (admin function)
const getAllOrders = async (req, res) => {
  try {
    const [ordersResult] = await pool.query(`
      SELECT 
        o.*,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        p.name as product_name,
        p.price as product_price
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN products p ON o.product_id = p.id
      ORDER BY o.order_date DESC
    `);

    res.json({
      success: true,
      count: ordersResult.length,
      data: ordersResult
    });

  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get orders',
      details: error.message
    });
  }
};

module.exports = {
  placeOrder,
  getOrder,
  getOrdersByEmail,
  verifyPayment,
  getAllOrders
}; 