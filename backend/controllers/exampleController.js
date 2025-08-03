const pool = require('../config/db');

// Example: Get all products using the simplified db.js
const getAllProducts = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products');
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ 
      success: false,
      error: 'Database error' 
    });
  }
};

// Example: Get product by ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    res.json({
      success: true,
      data: rows[0]
    });
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ 
      success: false,
      error: 'Database error' 
    });
  }
};

// Example: Create a new product
const createProduct = async (req, res) => {
  try {
    const { name, price, originalPrice, image, category, description } = req.body;
    
    const [result] = await pool.query(
      'INSERT INTO products (name, price, originalPrice, image, category, description) VALUES (?, ?, ?, ?, ?, ?)',
      [name, price, originalPrice, image, category, description]
    );
    
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { id: result.insertId, ...req.body }
    });
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ 
      success: false,
      error: 'Database error' 
    });
  }
};

// Example: Update a product
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, originalPrice, image, category, description } = req.body;
    
    const [result] = await pool.query(
      'UPDATE products SET name = ?, price = ?, originalPrice = ?, image = ?, category = ?, description = ? WHERE id = ?',
      [name, price, originalPrice, image, category, description, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Product updated successfully'
    });
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ 
      success: false,
      error: 'Database error' 
    });
  }
};

// Example: Delete a product
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ 
      success: false,
      error: 'Database error' 
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
}; 