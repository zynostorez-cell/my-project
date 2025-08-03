const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

const testAPI = async () => {
  try {
    console.log('🧪 Testing ZYNO E-commerce API...\n');

    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data.message);
    console.log('   Environment:', healthResponse.data.environment);
    console.log('   Timestamp:', healthResponse.data.timestamp);
    console.log('');

    // Test products endpoint
    console.log('2. Testing products endpoint...');
    const productsResponse = await axios.get(`${BASE_URL}/api/products`);
    console.log('✅ Products endpoint working');
    console.log('   Total products:', productsResponse.data.count);
    console.log('   Products returned:', productsResponse.data.data.length);
    console.log('');

    // Test featured products
    console.log('3. Testing featured products...');
    const featuredResponse = await axios.get(`${BASE_URL}/api/products/featured?limit=3`);
    console.log('✅ Featured products endpoint working');
    console.log('   Featured products:', featuredResponse.data.count);
    console.log('');

    // Test product categories
    console.log('4. Testing product categories...');
    const categories = ['posters', 'polaroids', 'tshirts'];
    for (const category of categories) {
      const categoryResponse = await axios.get(`${BASE_URL}/api/products/category/${category}`);
      console.log(`   ${category}: ${categoryResponse.data.count} products`);
    }
    console.log('✅ Category endpoints working');
    console.log('');

    // Test search functionality
    console.log('5. Testing search functionality...');
    const searchResponse = await axios.get(`${BASE_URL}/api/products/search?q=velociraptor`);
    console.log('✅ Search endpoint working');
    console.log('   Search results for "velociraptor":', searchResponse.data.count);
    console.log('');

    console.log('🎉 All API tests passed successfully!');
    console.log('🚀 Your backend is ready to use!');
    console.log('');
    console.log('📚 API Documentation: Check README.md for detailed endpoints');
    console.log('🔗 Frontend Integration: Update your frontend to use these endpoints');

  } catch (error) {
    console.error('❌ API test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
    console.log('');
    console.log('💡 Make sure:');
    console.log('   1. MongoDB is running');
    console.log('   2. Backend server is started (npm run dev)');
    console.log('   3. Database is seeded (node utils/seedData.js)');
  }
};

// Run the test
testAPI(); 