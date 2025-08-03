# Quick Start Guide - ZYNO Store MySQL Backend

## 🚀 Quick Setup (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up MySQL Database
```bash
# Connect to MySQL as root
mysql -u root -p

# Run the setup script
source setup-database.sql
```

Or manually:
```sql
CREATE DATABASE zyno_store;
USE zyno_store;
-- Then run the SQL commands from setup-database.sql
```

### 3. Configure Environment
```bash
cp env.example .env
```

Edit `.env` file:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=zyno_store
DB_PORT=3306
```

### 4. Test Connection
```bash
node check-mysql.js
```

### 5. Seed Sample Data
```bash
node utils/seedData.js
```

### 6. Start Server
```bash
npm run dev
```

## 📁 Database Configuration Files

### Main Configuration
- **`config/database.js`** - Full database setup with table creation
- **`config/db.js`** - Simple connection pool for direct queries

### Usage Examples

#### Using the full database.js (recommended)
```javascript
const { getConnection } = require('../config/database');
const connection = getConnection();
const [rows] = await connection.execute('SELECT * FROM products');
```

#### Using the simple db.js
```javascript
const pool = require('../config/db');
const [rows] = await pool.query('SELECT * FROM products');
```

## 🔧 API Endpoints

All endpoints work exactly the same as before:

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `GET /api/products/featured` - Get featured products
- `POST /api/order` - Create order
- `POST /api/verify` - Verify payment
- `GET /api/order/:id` - Get order details

## 🗄️ Database Schema

The application creates these tables automatically:

- **`products`** - Product information with JSON fields for sizes/colors
- **`reviews`** - Product reviews with foreign key to products
- **`orders`** - Order information with user details
- **`order_items`** - Order line items with foreign keys

## 🧪 Testing

### Test Database Connection
```bash
node check-mysql.js
```

### Test API Endpoints
```bash
# Get all products
curl http://localhost:5000/api/products

# Get featured products
curl http://localhost:5000/api/products/featured
```

## 🔍 Troubleshooting

### Connection Issues
1. **MySQL not running**: Start MySQL service
2. **Wrong password**: Check `.env` file
3. **Database doesn't exist**: Run `setup-database.sql`

### Permission Issues
```sql
GRANT ALL PRIVILEGES ON zyno_store.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
```

## 📚 Next Steps

1. **Customize Products**: Add your own products via API or database
2. **Configure Razorpay**: Add your Razorpay keys to `.env`
3. **Deploy**: Update production environment variables
4. **Monitor**: Check logs and database performance

## 🎯 Key Features

- ✅ **MySQL Integration**: Full MySQL support with mysql2
- ✅ **Connection Pooling**: Efficient database connections
- ✅ **Transaction Support**: ACID compliance for orders
- ✅ **Foreign Keys**: Data integrity with relationships
- ✅ **JSON Fields**: Flexible storage for sizes/colors
- ✅ **API Compatibility**: Same endpoints as MongoDB version

Your e-commerce backend is now fully MySQL-powered! 🚀 