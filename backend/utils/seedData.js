const { connectDB, getConnection } = require('../config/database');
const Product = require('../models/Product');
require('dotenv').config();

const sampleProducts = [
  {
    name: "Velociraptor Hunt Poster",
    price: 299,
    description: "Premium quality poster featuring a pack of velociraptors in their natural hunting environment",
    stock: 50,
    image: "/placeholder.svg?height=400&width=300&text=Velociraptor+Hunt",
    category: "posters",
    rating: 4.8,
    reviews: [
      { id: "1", user: "Alex", rating: 5, comment: "Amazing quality!", date: "2024-01-15" },
      { id: "2", user: "Sarah", rating: 4, comment: "Love the design", date: "2024-01-10" },
         ],
     isNewProduct: true,
     isBestseller: true,
     inStock: true,
   },
  {
    name: "T-Rex Roar T-Shirt",
    price: 599,
    description: "Premium cotton t-shirt with fierce T-Rex design",
    stock: 30,
    image: "/placeholder.svg?height=400&width=300&text=T-Rex+Roar+Tshirt",
    category: "tshirts",
    rating: 4.7,
    reviews: [
      { id: "3", user: "Mike", rating: 5, comment: "Perfect fit!", date: "2024-01-12" },
      { id: "4", user: "Emma", rating: 4, comment: "Great quality", date: "2024-01-08" },
    ],
    isBestseller: true,
    inStock: true,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Black", "White", "Gray"],
  },
  {
    name: "Raptor Pack Polaroid Set",
    price: 399,
    description: "Vintage-style polaroid collection featuring different raptor species",
    stock: 25,
    image: "/placeholder.svg?height=400&width=300&text=Raptor+Polaroids",
    category: "polaroids",
    rating: 4.9,
    reviews: [
      { id: "5", user: "John", rating: 5, comment: "Unique collection!", date: "2024-01-14" },
      { id: "6", user: "Lisa", rating: 5, comment: "Perfect for my wall", date: "2024-01-09" },
         ],
     isNewProduct: true,
     inStock: true,
   },
  {
    name: "Jurassic Landscape Poster",
    price: 349,
    description: "Breathtaking prehistoric landscape with various dinosaur species",
    stock: 40,
    image: "/placeholder.svg?height=400&width=300&text=Jurassic+Landscape",
    category: "posters",
    rating: 4.6,
    reviews: [
      { id: "7", user: "David", rating: 5, comment: "Stunning artwork!", date: "2024-01-13" },
      { id: "8", user: "Anna", rating: 4, comment: "Beautiful colors", date: "2024-01-07" },
    ],
    inStock: true,
  },
  {
    name: "Raptor Claw T-Shirt",
    price: 549,
    description: "Edgy design featuring detailed raptor claw artwork",
    stock: 35,
    image: "/placeholder.svg?height=400&width=300&text=Raptor+Claw+Tshirt",
    category: "tshirts",
    rating: 4.5,
    reviews: [
      { id: "9", user: "Tom", rating: 5, comment: "Awesome design!", date: "2024-01-11" },
      { id: "10", user: "Rachel", rating: 4, comment: "Great material", date: "2024-01-06" },
    ],
    inStock: true,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Black", "Navy", "Red"],
  },
  {
    name: "Dinosaur Fossil Polaroid",
    price: 299,
    description: "Vintage polaroid featuring ancient dinosaur fossils",
    stock: 20,
    image: "/placeholder.svg?height=400&width=300&text=Dinosaur+Fossil",
    category: "polaroids",
    rating: 4.4,
    reviews: [
      { id: "11", user: "Chris", rating: 4, comment: "Interesting concept", date: "2024-01-05" },
      { id: "12", user: "Maria", rating: 5, comment: "Love the vintage look", date: "2024-01-04" },
    ],
    inStock: true,
  },
  {
    name: "Stegosaurus Battle Poster",
    price: 279,
    description: "Epic battle scene featuring Stegosaurus in action",
    stock: 45,
    image: "/placeholder.svg?height=400&width=300&text=Stegosaurus+Battle",
    category: "posters",
    rating: 4.3,
    reviews: [
      { id: "13", user: "James", rating: 4, comment: "Dynamic artwork", date: "2024-01-03" },
      { id: "14", user: "Sophie", rating: 4, comment: "Great for kids room", date: "2024-01-02" },
    ],
    inStock: true,
  },
  {
    name: "Dino Hunter T-Shirt",
    price: 649,
    description: "Bold design with dinosaur hunter theme",
    stock: 30,
    image: "/placeholder.svg?height=400&width=300&text=Dino+Hunter+Tshirt",
    category: "tshirts",
    rating: 4.6,
    reviews: [
      { id: "15", user: "Kevin", rating: 5, comment: "Perfect for outdoor activities", date: "2024-01-01" },
      { id: "16", user: "Laura", rating: 4, comment: "Comfortable fit", date: "2023-12-31" },
         ],
     isNewProduct: true,
     inStock: true,
     sizes: ["S", "M", "L", "XL", "XXL"],
     colors: ["Olive", "Black", "Brown"],
   },
];

const seedDatabase = async () => {
  try {
    // Connect to MySQL
    await connectDB();
    console.log('Connected to MySQL');

    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');

    // Insert sample products
    const products = await Product.insertMany(sampleProducts);
    console.log(`Inserted ${products.length} products`);

    // Insert reviews for each product
    const connection = getConnection();
    for (const product of sampleProducts) {
      if (product.reviews && product.reviews.length > 0) {
        const createdProduct = products.find(p => p.name === product.name);
        if (createdProduct) {
          for (const review of product.reviews) {
            await connection.execute(
              'INSERT INTO reviews (productId, reviewId, user, rating, comment, date) VALUES (?, ?, ?, ?, ?, ?)',
              [createdProduct.id, review.id, review.user, review.rating, review.comment, review.date]
            );
          }
        }
      }
    }

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleProducts }; 