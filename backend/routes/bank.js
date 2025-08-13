const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// Get current bank balance
router.get('/balance', authenticate, (req, res) => {
  db.get(
    'SELECT * FROM bank_balance ORDER BY updated_at DESC LIMIT 1',
    [],
    (err, balance) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(balance || { amount: 0 });
    }
  );
});

// Update bank balance
router.post('/balance', authenticate, (req, res) => {
  const { amount, description } = req.body;
  
  if (typeof amount !== 'number') {
    return res.status(400).json({ error: 'Amount must be a number' });
  }

  // Get current balance first
  db.get('SELECT amount FROM bank_balance ORDER BY updated_at DESC LIMIT 1', [], (err, currentBalance) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const currentAmount = currentBalance ? currentBalance.amount : 0;
    const newAmount = currentAmount + amount; // Add or subtract based on the amount sign

    // Insert new balance record
    db.run(
      'INSERT INTO bank_balance (amount, description) VALUES (?, ?)',
      [newAmount, description || `Balance ${amount >= 0 ? 'increased' : 'decreased'} by ${Math.abs(amount)}`],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });
        
        res.status(201).json({
          id: this.lastID,
          amount: newAmount,
          description,
          updated_at: new Date().toISOString()
        });
      }
    );
  });
});

// Get balance history
router.get('/history', authenticate, (req, res) => {
  db.all(
    'SELECT * FROM bank_balance ORDER BY updated_at DESC LIMIT 100',
    [],
    (err, history) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(history);
    }
  );
});

module.exports = router; 