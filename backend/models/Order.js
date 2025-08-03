const { getConnection } = require('../config/database');

class Order {
  // Create a new order
  static async create(orderData) {
    const connection = getConnection();
    
    const {
      user, items, totalAmount, razorpayOrderId, shippingMethod = 'standard'
    } = orderData;

    // Start transaction
    const conn = await connection.getConnection();
    await conn.beginTransaction();

    try {
      // Insert order
      const [orderResult] = await conn.execute(
        `INSERT INTO orders (userName, userEmail, userPhone, userStreet, userCity, userState, userPincode, 
          totalAmount, razorpayOrderId, shippingMethod) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user.name, user.email, user.phone, user.address.street, user.address.city,
          user.address.state, user.address.pincode, totalAmount, razorpayOrderId, shippingMethod
        ]
      );

      const orderId = orderResult.insertId;

      // Insert order items
      for (const item of items) {
        await conn.execute(
          `INSERT INTO order_items (orderId, productId, name, price, quantity, size, color, image) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId, item.productId, item.name, item.price, item.quantity,
            item.size || null, item.color || null, item.image
          ]
        );
      }

      await conn.commit();
      conn.release();

      // Return the created order
      return await this.findById(orderId);
    } catch (error) {
      await conn.rollback();
      conn.release();
      throw error;
    }
  }

  // Find order by ID
  static async findById(id) {
    const connection = getConnection();
    
    const [orderRows] = await connection.execute(
      'SELECT * FROM orders WHERE id = ?',
      [id]
    );

    if (orderRows.length === 0) {
      return null;
    }

    const order = orderRows[0];

    // Get order items
    const [itemRows] = await connection.execute(
      'SELECT * FROM order_items WHERE orderId = ?',
      [id]
    );

    // Format the order to match the original structure
    return {
      _id: order.id,
      user: {
        name: order.userName,
        email: order.userEmail,
        phone: order.userPhone,
        address: {
          street: order.userStreet,
          city: order.userCity,
          state: order.userState,
          pincode: order.userPincode,
        }
      },
      items: itemRows.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        image: item.image,
      })),
      totalAmount: order.totalAmount,
      razorpayOrderId: order.razorpayOrderId,
      razorpayPaymentId: order.razorpayPaymentId,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      shippingMethod: order.shippingMethod,
      trackingNumber: order.trackingNumber,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }

  // Find order by Razorpay order ID
  static async findOne(query) {
    const connection = getConnection();
    
    if (query.razorpayOrderId) {
      const [orderRows] = await connection.execute(
        'SELECT * FROM orders WHERE razorpayOrderId = ?',
        [query.razorpayOrderId]
      );

      if (orderRows.length === 0) {
        return null;
      }

      return await this.findById(orderRows[0].id);
    }

    return null;
  }

  // Find orders by email
  static async find(query, sort = {}) {
    const connection = getConnection();
    
    let sql = 'SELECT * FROM orders WHERE 1=1';
    const params = [];

    if (query['user.email']) {
      sql += ' AND userEmail = ?';
      params.push(query['user.email']);
    }

    // Apply sorting
    if (Object.keys(sort).length > 0) {
      const sortClauses = [];
      for (const [field, order] of Object.entries(sort)) {
        sortClauses.push(`${field} ${order === 1 ? 'ASC' : 'DESC'}`);
      }
      sql += ` ORDER BY ${sortClauses.join(', ')}`;
    } else {
      sql += ' ORDER BY createdAt DESC';
    }

    const [orderRows] = await connection.execute(sql, params);

    // Get items for each order
    const ordersWithItems = await Promise.all(
      orderRows.map(async (order) => {
        return await this.findById(order.id);
      })
    );

    return ordersWithItems;
  }

  // Update order
  static async findByIdAndUpdate(id, updateData) {
    const connection = getConnection();
    
    const updateFields = [];
    const params = [];

    // Build update query
    for (const [field, value] of Object.entries(updateData)) {
      if (field !== 'id' && field !== '_id') {
        updateFields.push(`${field} = ?`);
        params.push(value);
      }
    }

    if (updateFields.length === 0) {
      return await this.findById(id);
    }

    params.push(id);

    await connection.execute(
      `UPDATE orders SET ${updateFields.join(', ')} WHERE id = ?`,
      params
    );

    return await this.findById(id);
  }

  // Save method for updating existing order
  async save() {
    const connection = require('../config/database').getConnection();
    
    const updateFields = [];
    const params = [];

    // Build update query based on the order properties
    if (this.razorpayPaymentId !== undefined) {
      updateFields.push('razorpayPaymentId = ?');
      params.push(this.razorpayPaymentId);
    }
    if (this.paymentStatus !== undefined) {
      updateFields.push('paymentStatus = ?');
      params.push(this.paymentStatus);
    }
    if (this.orderStatus !== undefined) {
      updateFields.push('orderStatus = ?');
      params.push(this.orderStatus);
    }

    if (updateFields.length === 0) {
      return this;
    }

    params.push(this._id);

    await connection.execute(
      `UPDATE orders SET ${updateFields.join(', ')} WHERE id = ?`,
      params
    );

    return await Order.findById(this._id);
  }
}

module.exports = Order; 