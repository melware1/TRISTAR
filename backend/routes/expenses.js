const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// Get all expenses
router.get('/', authenticate, (req, res) => {
  db.all(
    `SELECT * FROM expenses ORDER BY date DESC`,
    [],
    (err, expenses) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(expenses);
    }
  );
});

// Create new expense
router.post('/', authenticate, (req, res) => {
  const { description, amount, type, date } = req.body;

  if (!description || !amount || !type) {
    return res.status(400).json({ error: 'Description, amount, and type are required' });
  }

  db.run(
    'INSERT INTO expenses (description, amount, type, date) VALUES (?, ?, ?, ?)',
    [description, amount, type, date || new Date().toISOString()],
    function(err) {
      if (err) {
        console.error('Error creating expense:', err);
        return res.status(500).json({ error: err.message });
      }

      // Get the created expense
      db.get(
        'SELECT * FROM expenses WHERE id = ?',
        [this.lastID],
        (err, expense) => {
          if (err) {
            console.error('Error fetching created expense:', err);
            return res.status(500).json({ error: err.message });
          }
          res.status(201).json(expense);
        }
      );
    }
  );
});

// Update expense
router.put('/:id', authenticate, (req, res) => {
  const { id } = req.params;
  const { description, amount, type, date } = req.body;

  if (!description || !amount || !type) {
    return res.status(400).json({ error: 'Description, amount, and type are required' });
  }

  db.run(
    'UPDATE expenses SET description = ?, amount = ?, type = ?, date = ? WHERE id = ?',
    [description, amount, type, date, id],
    function(err) {
      if (err) {
        console.error('Error updating expense:', err);
        return res.status(500).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Expense not found' });
      }

      // Get the updated expense
      db.get(
        'SELECT * FROM expenses WHERE id = ?',
        [id],
        (err, expense) => {
          if (err) {
            console.error('Error fetching updated expense:', err);
            return res.status(500).json({ error: err.message });
          }
          res.json(expense);
        }
      );
    }
  );
});

// Delete expense
router.delete('/:id', authenticate, (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM expenses WHERE id = ?', [id], function(err) {
    if (err) {
      console.error('Error deleting expense:', err);
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    res.json({ message: 'Expense deleted successfully' });
  });
});

module.exports = router; 