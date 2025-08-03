const mysql = require('mysql2/promise');

let connection;

const connectDB = async () => {
  try {
    // MySQL connection configuration
    const dbConfig = {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'your_password_here',
      database: process.env.DB_NAME || 'zyno_store',
      port: process.env.DB_PORT || 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      acquireTimeout: 60000,
      timeout: 60000,
      reconnect: true
    };

    // Create connection pool
    connection = mysql.createPool(dbConfig);

    // Test the connection
    const testConnection = await connection.getConnection();
    console.log(`MySQL Connected: ${dbConfig.host}:${dbConfig.port}`);
    console.log(`Database: ${dbConfig.database}`);
    testConnection.release();

    // Initialize database tables
    await initializeTables();

  } catch (error) {
    console.error('Error connecting to MySQL:', error.message);
    console.log('');
    console.log('🔧 To fix this MySQL connection issue:');
    console.log('   1. Make sure MySQL server is running');
    console.log('   2. Check your database credentials in .env file');
    console.log('   3. Create the database: CREATE DATABASE zyno_store;');
    console.log('   4. Ensure the user has proper permissions');
    console.log('');
    process.exit(1);
  }
};

const initializeTables = async () => {
  try {
    // Create customers table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS customers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(20) NOT NULL,
        address TEXT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create products table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        description TEXT NOT NULL,
        stock INT NOT NULL DEFAULT 0,
        image VARCHAR(500),
        category ENUM('posters', 'polaroids', 'tshirts') NOT NULL,
        rating DECIMAL(3,2) DEFAULT 0.00,
        isNewProduct BOOLEAN DEFAULT FALSE,
        isBestseller BOOLEAN DEFAULT FALSE,
        inStock BOOLEAN DEFAULT TRUE,
        sizes JSON,
        colors JSON,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_category (category),
        INDEX idx_name (name),
        INDEX idx_new_bestseller (isNewProduct, isBestseller)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create orders table (simplified structure)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        customer_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL CHECK (quantity > 0),
        total_price DECIMAL(10,2) NOT NULL,
        order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        razorpayOrderId VARCHAR(255),
        razorpayPaymentId VARCHAR(255),
        paymentStatus ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
        orderStatus ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        INDEX idx_customer_id (customer_id),
        INDEX idx_product_id (product_id),
        INDEX idx_order_date (order_date),
        INDEX idx_razorpayOrderId (razorpayOrderId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create reviews table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        productId INT NOT NULL,
        reviewId VARCHAR(50) NOT NULL,
        user VARCHAR(100) NOT NULL,
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT NOT NULL,
        date VARCHAR(20) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE,
        INDEX idx_productId (productId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log('✅ Database tables initialized successfully');
  } catch (error) {
    console.error('Error initializing tables:', error);
    throw error;
  }
};

const getConnection = () => {
  if (!connection) {
    throw new Error('Database not connected. Call connectDB() first.');
  }
  return connection;
};

module.exports = { connectDB, getConnection }; 