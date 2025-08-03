const { connectDB } = require('./config/database');

const checkMySQL = async () => {
  try {
    console.log('🔍 Checking MySQL connection...');
    
    // Try to connect to MySQL
    await connectDB();
    
    console.log('✅ MySQL is running and connected!');
    console.log('📍 Database tables initialized successfully');
    
  } catch (error) {
    console.log('❌ MySQL connection failed');
    console.log('💡 To fix this, you can:');
    console.log('   1. Make sure MySQL server is running');
    console.log('   2. Check your database credentials in .env file');
    console.log('   3. Create the database: CREATE DATABASE zyno_store;');
    console.log('   4. Ensure the user has proper permissions');
    console.log('');
    console.log('Error details:', error.message);
  }
};

checkMySQL(); 