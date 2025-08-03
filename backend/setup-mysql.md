# MySQL Setup Guide for ZYNO E-commerce Backend

This guide will help you set up MySQL for the ZYNO e-commerce backend.

## Prerequisites

1. **MySQL Server** - Install MySQL Server on your system
2. **Node.js** - Version 16 or higher
3. **npm** or **yarn** - Package manager

## Installation Steps

### 1. Install MySQL Server

#### Windows:
- Download MySQL Installer from [MySQL Official Website](https://dev.mysql.com/downloads/installer/)
- Run the installer and follow the setup wizard
- Remember the root password you set during installation

#### macOS:
```bash
# Using Homebrew
brew install mysql
brew services start mysql
```

#### Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install mysql-server
sudo systemctl start mysql
sudo systemctl enable mysql
```

### 2. Create Database and User

Connect to MySQL as root:
```bash
mysql -u root -p
```

Create the database:
```sql
CREATE DATABASE zyno_store;
```

Create a dedicated user (optional but recommended):
```sql
CREATE USER 'zyno_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON zyno_store.* TO 'zyno_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Configure Environment Variables

Copy the example environment file:
```bash
cp env.example .env
```

Edit `.env` file with your MySQL credentials:
```env
# MySQL Configuration
DB_HOST=localhost
DB_USER=root  # or zyno_user if you created a dedicated user
DB_PASSWORD=your_mysql_password_here
DB_NAME=zyno_store
DB_PORT=3306

# Other configurations...
RAZORPAY_KEY_ID=your_razorpay_key_id_here
RAZORPAY_SECRET=your_razorpay_secret_here
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
JWT_SECRET=your_jwt_secret_here
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Test Database Connection

```bash
node check-mysql.js
```

You should see:
```
🔍 Checking MySQL connection...
✅ MySQL is running and connected!
📍 Database tables initialized successfully
```

### 6. Seed the Database (Optional)

To populate the database with sample products:
```bash
node utils/seedData.js
```

### 7. Start the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## Database Schema

The application automatically creates the following tables:

### Products Table
- `id` - Primary key
- `name` - Product name
- `price` - Current price
- `originalPrice` - Original price
- `image` - Product image URL
- `category` - Product category (posters, polaroids, tshirts)
- `description` - Product description
- `rating` - Average rating
- `isNewProduct` - New product flag
- `isBestseller` - Bestseller flag
- `inStock` - Stock availability
- `sizes` - Available sizes (JSON)
- `colors` - Available colors (JSON)
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

### Reviews Table
- `id` - Primary key
- `productId` - Foreign key to products
- `reviewId` - Review identifier
- `user` - Reviewer name
- `rating` - Rating (1-5)
- `comment` - Review comment
- `date` - Review date
- `createdAt` - Creation timestamp

### Orders Table
- `id` - Primary key
- `userName` - Customer name
- `userEmail` - Customer email
- `userPhone` - Customer phone
- `userStreet` - Street address
- `userCity` - City
- `userState` - State
- `userPincode` - Pincode
- `totalAmount` - Order total
- `razorpayOrderId` - Razorpay order ID
- `razorpayPaymentId` - Razorpay payment ID
- `paymentStatus` - Payment status
- `orderStatus` - Order status
- `shippingMethod` - Shipping method
- `trackingNumber` - Tracking number
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

### Order Items Table
- `id` - Primary key
- `orderId` - Foreign key to orders
- `productId` - Foreign key to products
- `name` - Product name
- `price` - Product price
- `quantity` - Quantity ordered
- `size` - Product size
- `color` - Product color
- `image` - Product image
- `createdAt` - Creation timestamp

## Troubleshooting

### Connection Issues
1. **Access denied**: Check username and password in `.env`
2. **Connection refused**: Ensure MySQL server is running
3. **Database doesn't exist**: Create the database manually

### Permission Issues
```sql
-- Grant all privileges to root (for development only)
GRANT ALL PRIVILEGES ON *.* TO 'root'@'localhost' WITH GRANT OPTION;
FLUSH PRIVILEGES;
```

### Port Issues
- Default MySQL port is 3306
- If using a different port, update `DB_PORT` in `.env`

## Security Notes

1. **Never commit `.env` file** to version control
2. **Use strong passwords** for database users
3. **Limit database user privileges** in production
4. **Enable SSL** for production database connections
5. **Regular backups** of your database

## API Endpoints

The backend provides the following API endpoints:

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `GET /api/products/featured` - Get featured products
- `GET /api/products/category/:category` - Get products by category
- `GET /api/products/search` - Search products
- `POST /api/order` - Create order
- `POST /api/verify` - Verify payment
- `GET /api/order/:id` - Get order by ID
- `GET /api/orders` - Get orders by email

All endpoints maintain the same structure as the original MongoDB implementation. 