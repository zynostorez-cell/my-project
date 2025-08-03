# ZYNO E-commerce Backend API

A complete Node.js backend for the ZYNO e-commerce website with Razorpay payment integration, MySQL database, and comprehensive product management.

## 🚀 Features

- **Product Management**: CRUD operations for products with categories, search, and filtering
- **Payment Integration**: Secure Razorpay payment gateway integration
- **Order Management**: Complete order lifecycle with status tracking
- **Security**: Rate limiting, CORS, Helmet security headers
- **Error Handling**: Comprehensive error handling and validation
- **Database**: MySQL with mysql2 library
- **API Documentation**: RESTful API with clear endpoints

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL Server (local or cloud instance)
- Razorpay account and API keys
- npm or yarn package manager

## 🛠️ Installation

1. **Clone the repository and navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   # MySQL Configuration
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password_here
   DB_NAME=zyno_store
   DB_PORT=3306
   
   # Razorpay Configuration
   RAZORPAY_KEY_ID=your_razorpay_key_id_here
   RAZORPAY_SECRET=your_razorpay_secret_here
   
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   
   # CORS Configuration
   CORS_ORIGIN=http://localhost:3000
   
   # Security
   JWT_SECRET=your_jwt_secret_here
   ```

4. **Test database connection**
   ```bash
   node check-mysql.js
   ```

5. **Seed the database with sample products**
   ```bash
   node utils/seedData.js
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

## 🏃‍♂️ Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `node check-mysql.js` - Test MySQL connection
- `node utils/seedData.js` - Seed database with sample products

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Health Check
```
GET /health
```

### Products

#### Get All Products
```
GET /api/products
```
**Query Parameters:**
- `category` - Filter by category (posters, polaroids, tshirts)
- `search` - Search in product name and description
- `sort` - Sort by field (e.g., `price`, `-price`, `name`, `-name`)
- `limit` - Number of products per page (default: 20)
- `page` - Page number (default: 1)

**Example:**
```bash
GET /api/products?category=posters&sort=-price&limit=10&page=1
```

#### Get Single Product
```
GET /api/products/:id
```

#### Get Featured Products
```
GET /api/products/featured?limit=8
```

#### Get Products by Category
```
GET /api/products/category/:category
```

#### Search Products
```
GET /api/products/search?q=velociraptor&limit=10
```

### Orders & Payments

#### Place Order
```
POST /api/place-order
```
**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91 98765 43210",
  "address": "123 Main St, Mumbai, Maharashtra - 400001",
  "productId": 1,
  "quantity": 2
}
```

#### Get Order by ID
```
GET /api/order/:id
```

#### Get Orders by Email
```
GET /api/orders?email=john@example.com
```

#### Get All Orders (Admin)
```
GET /api/all-orders
```

#### Verify Payment
```
POST /api/verify
```
**Request Body:**
```json
{
  "razorpay_order_id": "order_id_from_razorpay",
  "razorpay_payment_id": "payment_id_from_razorpay",
  "razorpay_signature": "signature_from_razorpay"
}
```

#### Get Order by ID
```
GET /api/order/:id
```

#### Get Orders by Email
```
GET /api/orders?email=john@example.com
```

## 🔧 Configuration

### MySQL Setup

1. **Local MySQL:**
   - Install MySQL Server locally
   - Start MySQL service
   - Create database: `CREATE DATABASE zyno_ecommerce;`
   - Update connection details in `.env`

2. **Cloud MySQL (AWS RDS, Google Cloud SQL, etc.):**
   - Create MySQL instance in your cloud provider
   - Get connection details and update `.env`
   - Ensure proper security groups/firewall rules

For detailed MySQL setup instructions, see [setup-mysql.md](./setup-mysql.md)

### Razorpay Setup

1. **Create Razorpay Account:**
   - Sign up at [Razorpay](https://razorpay.com)
   - Complete KYC verification

2. **Get API Keys:**
   - Go to Settings → API Keys
   - Generate new key pair
   - Add to `.env` file

3. **Webhook Configuration (Optional):**
   - Set webhook URL in Razorpay dashboard
   - URL: `https://your-domain.com/api/webhook`

## 🛡️ Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS Protection**: Configurable CORS settings
- **Helmet**: Security headers
- **Input Validation**: Request body validation
- **Error Handling**: Secure error responses
- **Payment Verification**: Cryptographic signature verification

## 📁 Project Structure

```
backend/
├── config/
│   ├── database.js          # MySQL connection
│   └── razorpay.js          # Razorpay configuration
├── controllers/
│   ├── productController.js # Product logic
│   └── paymentController.js # Payment logic
├── middleware/
│   ├── asyncHandler.js      # Async error handler
│   └── errorHandler.js      # Global error handler
├── models/
│   ├── Product.js           # Product model (MySQL)
│   └── Order.js             # Order model (MySQL)
├── routes/
│   ├── productRoutes.js     # Product routes
│   └── paymentRoutes.js     # Payment routes
├── utils/
│   └── seedData.js          # Database seeder
├── .env                     # Environment variables
├── package.json             # Dependencies
├── server.js                # Main server file
├── check-mysql.js           # MySQL connection test
├── setup-mysql.md           # MySQL setup guide
└── README.md                # This file
```

## 🧪 Testing

### Manual Testing with cURL

1. **Get all products:**
   ```bash
   curl http://localhost:5000/api/products
   ```

2. **Create an order:**
   ```bash
   curl -X POST http://localhost:5000/api/order \
     -H "Content-Type: application/json" \
     -d '{
       "items": [{"productId": "product_id", "quantity": 1}],
       "user": {
         "name": "Test User",
         "email": "test@example.com",
         "phone": "+91 98765 43210",
         "address": {
           "street": "Test St",
           "city": "Mumbai",
           "state": "Maharashtra",
           "pincode": "400001"
         }
       }
     }'
   ```

## 🚀 Deployment

### Environment Variables for Production

```env
NODE_ENV=production
DB_HOST=your_production_mysql_host
DB_USER=your_production_mysql_user
DB_PASSWORD=your_production_mysql_password
DB_NAME=zyno_store
DB_PORT=3306
RAZORPAY_KEY_ID=your_production_razorpay_key
RAZORPAY_SECRET=your_production_razorpay_secret
CORS_ORIGIN=https://your-frontend-domain.com
```

### PM2 Deployment

```bash
npm install -g pm2
pm2 start server.js --name "zyno-backend"
pm2 save
pm2 startup
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the API documentation
- See [setup-mysql.md](./setup-mysql.md) for MySQL setup help

## 🔄 Version History

- **v2.0.0** - Migrated from MongoDB to MySQL
- **v1.0.0** - Initial release with MongoDB and basic e-commerce functionality
- Features: Product management, Razorpay integration, order processing

---

**Made with ❤️ by the ZYNO Team** 