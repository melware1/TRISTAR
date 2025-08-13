const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// Get all sales
router.get('/', authenticate, (req, res) => {
  db.all(
    `SELECT * FROM sales ORDER BY date DESC`,
    [],
    (err, sales) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ data: sales });
    }
  );
});

// Create new sale
router.post('/', authenticate, (req, res) => {
  const { customerName, amount, description, paymentMethod, notes } = req.body;

  if (!customerName) {
    return res.status(400).json({ error: 'Customer name is required' });
  }

  db.run(
    'INSERT INTO sales (customerName, amount, description, paymentMethod, notes, date) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)',
    [customerName, amount, description, paymentMethod, notes],
    function(err) {
      if (err) {
        console.error('Error creating sale:', err);
        return res.status(500).json({ error: err.message });
      }

      // Get the created sale
      db.get(
        'SELECT * FROM sales WHERE id = ?',
        [this.lastID],
        (err, sale) => {
          if (err) {
            console.error('Error fetching created sale:', err);
            return res.status(500).json({ error: err.message });
          }
          res.status(201).json({ data: sale });
        }
      );
    }
  );
});

// Get sales statistics
router.get('/stats', authenticate, (req, res) => {
  db.get(
    `SELECT 
       COUNT(*) as total_sales,
       SUM(amount) as total_amount,
       AVG(amount) as average_sale
     FROM sales`,
    [],
    (err, stats) => {
      if (err) return res.status(500).json({ error: err.message });
      
      // Get sales by month
      db.all(
        `SELECT 
           strftime('%Y-%m', date) as month,
           COUNT(*) as count,
           SUM(amount) as total
         FROM sales
         GROUP BY strftime('%Y-%m', date)
         ORDER BY month`,
        [],
        (err, monthly) => {
          if (err) return res.status(500).json({ error: err.message });
          
          res.json({
            ...stats,
            monthly_sales: monthly
          });
        }
      );
    }
  );
});

module.exports = router;