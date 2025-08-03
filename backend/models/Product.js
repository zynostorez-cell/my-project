const { getConnection } = require('../config/database');

class Product {
  // Get all products with filtering, sorting, and pagination
  static async find(query = {}, sort = {}, limit = 20, skip = 0) {
    const connection = getConnection();
    
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    // Apply filters
    if (query.category) {
      sql += ' AND category = ?';
      params.push(query.category);
    }

    if (query.$or) {
      // Handle search functionality
      const searchConditions = [];
      query.$or.forEach(condition => {
        if (condition.name && condition.name.$regex) {
          searchConditions.push('name LIKE ?');
          params.push(`%${condition.name.$regex}%`);
        }
        if (condition.description && condition.description.$regex) {
          searchConditions.push('description LIKE ?');
          params.push(`%${condition.description.$regex}%`);
        }
      });
      if (searchConditions.length > 0) {
        sql += ` AND (${searchConditions.join(' OR ')})`;
      }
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

    // Apply pagination
    sql += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(skip));

    const [rows] = await connection.execute(sql, params);
    
    // Get reviews for each product
    const productsWithReviews = await Promise.all(
      rows.map(async (product) => {
        const reviews = await this.getReviews(product.id);
        return {
          ...product,
          reviews,
          sizes: product.sizes ? JSON.parse(product.sizes) : [],
          colors: product.colors ? JSON.parse(product.colors) : []
        };
      })
    );

    return productsWithReviews;
  }

  // Get product by ID
  static async findById(id) {
    const connection = getConnection();
    
    const [rows] = await connection.execute(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    const product = rows[0];
    const reviews = await this.getReviews(product.id);

    return {
      ...product,
      reviews,
      sizes: product.sizes ? JSON.parse(product.sizes) : [],
      colors: product.colors ? JSON.parse(product.colors) : []
    };
  }

  // Count documents for pagination
  static async countDocuments(query = {}) {
    const connection = getConnection();
    
    let sql = 'SELECT COUNT(*) as count FROM products WHERE 1=1';
    const params = [];

    // Apply filters
    if (query.category) {
      sql += ' AND category = ?';
      params.push(query.category);
    }

    if (query.$or) {
      // Handle search functionality
      const searchConditions = [];
      query.$or.forEach(condition => {
        if (condition.name && condition.name.$regex) {
          searchConditions.push('name LIKE ?');
          params.push(`%${condition.name.$regex}%`);
        }
        if (condition.description && condition.description.$regex) {
          searchConditions.push('description LIKE ?');
          params.push(`%${condition.description.$regex}%`);
        }
      });
      if (searchConditions.length > 0) {
        sql += ` AND (${searchConditions.join(' OR ')})`;
      }
    }

    const [rows] = await connection.execute(sql, params);
    return rows[0].count;
  }

  // Get reviews for a product
  static async getReviews(productId) {
    const connection = getConnection();
    
    const [rows] = await connection.execute(
      'SELECT reviewId as id, user, rating, comment, date FROM reviews WHERE productId = ? ORDER BY createdAt DESC',
      [productId]
    );

    return rows;
  }

  // Create a new product
  static async create(productData) {
    const connection = getConnection();
    
    const {
      name, price, description, stock = 0, image, category,
      rating = 0, isNewProduct = false, isBestseller = false,
      inStock = true, sizes = [], colors = []
    } = productData;

    const [result] = await connection.execute(
      `INSERT INTO products (name, price, description, stock, image, category, 
        rating, isNewProduct, isBestseller, inStock, sizes, colors) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, price, description, stock, image, category,
        rating, isNewProduct, isBestseller, inStock,
        JSON.stringify(sizes), JSON.stringify(colors)
      ]
    );

    return { id: result.insertId, ...productData };
  }

  // Insert many products
  static async insertMany(products) {
    const connection = getConnection();
    
    const results = [];
    
    for (const product of products) {
      const result = await this.create(product);
      results.push(result);
    }

    return results;
  }

  // Delete all products
  static async deleteMany(query = {}) {
    const connection = getConnection();
    
    let sql = 'DELETE FROM products';
    const params = [];

    if (Object.keys(query).length > 0) {
      sql += ' WHERE 1=1';
      // Add conditions based on query
      if (query.category) {
        sql += ' AND category = ?';
        params.push(query.category);
      }
    }

    const [result] = await connection.execute(sql, params);
    return result;
  }
}

module.exports = Product; 