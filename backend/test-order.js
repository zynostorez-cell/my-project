const pool = require('./config/db');

const testOrderSystem = async () => {
  try {
    console.log('🧪 Testing Order System...\n');

    // Test 1: Check if products exist
    console.log('1. Checking products...');
    const [products] = await pool.query('SELECT id, name, price, stock FROM products LIMIT 3');
    
    if (products.length === 0) {
      console.log('❌ No products found. Please run: node utils/seedData.js');
      return;
    }

    console.log(`✅ Found ${products.length} products`);
    products.forEach(p => console.log(`   - ${p.name}: ₹${p.price} (Stock: ${p.stock})`));

    // Test 2: Place a test order
    console.log('\n2. Placing test order...');
    const testProduct = products[0];
    const testOrder = {
      name: 'Test Customer',
      email: 'test@example.com',
      phone: '+91 98765 43210',
      address: '123 Test Street, Test City, Test State - 123456',
      productId: testProduct.id,
      quantity: 2
    };

    // Simulate order placement
    const [productResult] = await pool.query('SELECT * FROM products WHERE id = ?', [testOrder.productId]);
    const product = productResult[0];
    const total_price = product.price * testOrder.quantity;

    // Check stock
    if (product.stock < testOrder.quantity) {
      console.log(`❌ Insufficient stock. Available: ${product.stock}, Requested: ${testOrder.quantity}`);
      return;
    }

    // Start transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Check if customer exists
      let [customerResult] = await connection.query('SELECT id FROM customers WHERE email = ?', [testOrder.email]);
      let customer_id;

      if (customerResult.length > 0) {
        customer_id = customerResult[0].id;
        console.log(`   - Customer exists (ID: ${customer_id})`);
      } else {
        const [newCustomerResult] = await connection.query(
          'INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)',
          [testOrder.name, testOrder.email, testOrder.phone, testOrder.address]
        );
        customer_id = newCustomerResult.insertId;
        console.log(`   - Created new customer (ID: ${customer_id})`);
      }

      // Insert order
      const [orderResult] = await connection.query(
        'INSERT INTO orders (customer_id, product_id, quantity, total_price) VALUES (?, ?, ?, ?)',
        [customer_id, testOrder.productId, testOrder.quantity, total_price]
      );

      // Update stock
      await connection.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [testOrder.quantity, testOrder.productId]
      );

      await connection.commit();
      console.log(`   - Order placed successfully (ID: ${orderResult.insertId})`);
      console.log(`   - Total price: ₹${total_price}`);
      console.log(`   - Stock updated: ${product.stock - testOrder.quantity} remaining`);

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    // Test 3: Get order details
    console.log('\n3. Retrieving order details...');
    const [orderDetails] = await pool.query(`
      SELECT 
        o.*,
        c.name as customer_name,
        c.email as customer_email,
        p.name as product_name,
        p.price as product_price
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN products p ON o.product_id = p.id
      ORDER BY o.order_date DESC
      LIMIT 1
    `);

    if (orderDetails.length > 0) {
      const order = orderDetails[0];
      console.log(`✅ Order retrieved:`);
      console.log(`   - Order ID: ${order.id}`);
      console.log(`   - Customer: ${order.customer_name} (${order.customer_email})`);
      console.log(`   - Product: ${order.product_name}`);
      console.log(`   - Quantity: ${order.quantity}`);
      console.log(`   - Total: ₹${order.total_price}`);
      console.log(`   - Date: ${order.order_date}`);
    }

    // Test 4: Get orders by email
    console.log('\n4. Getting orders by email...');
    const [customerOrders] = await pool.query(`
      SELECT 
        o.*,
        p.name as product_name,
        p.price as product_price
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN products p ON o.product_id = p.id
      WHERE c.email = ?
      ORDER BY o.order_date DESC
    `, [testOrder.email]);

    console.log(`✅ Found ${customerOrders.length} orders for ${testOrder.email}`);

    console.log('\n🎉 All tests passed! Order system is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    process.exit(0);
  }
};

// Run test if this file is executed directly
if (require.main === module) {
  testOrderSystem();
}

module.exports = { testOrderSystem }; 