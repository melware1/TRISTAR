const express = require('express');
const router = express.Router();
const db = require('../db');

// Get invoice by sale ID
router.get('/:saleId', async (req, res) => {
  try {
    const { saleId } = req.params;
    db.get('SELECT * FROM invoices WHERE sale_id = ?', [saleId], (err, row) => {
      if (err) {
        console.error('Error fetching invoice:', err);
        return res.status(500).json({ error: 'Failed to fetch invoice' });
      }
      
      if (!row) {
        return res.status(404).json({ error: 'Invoice not found' });
      }
      
      res.json(row);
    });
  } catch (err) {
    console.error('Error fetching invoice:', err);
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

// Create new invoice
router.post('/', async (req, res) => {
  try {
    const { sale_id, amount, tax, total_amount, status } = req.body;
    const invoice_number = `INV-${Date.now()}`;
    
    db.run(`
      INSERT INTO invoices (invoice_number, sale_id, amount, tax, total_amount, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [invoice_number, sale_id, amount, tax, total_amount, status || 'pending'], function(err) {
      if (err) {
        console.error('Error creating invoice:', err);
        return res.status(500).json({ error: 'Failed to create invoice' });
      }
      
      db.get('SELECT * FROM invoices WHERE id = ?', [this.lastID], (err, row) => {
        if (err) {
          console.error('Error fetching created invoice:', err);
          return res.status(500).json({ error: 'Failed to fetch created invoice' });
        }
        res.status(201).json(row);
      });
    });
  } catch (err) {
    console.error('Error creating invoice:', err);
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

// Update invoice status
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    db.run('UPDATE invoices SET status = ? WHERE id = ?', [status, id], function(err) {
      if (err) {
        console.error('Error updating invoice:', err);
        return res.status(500).json({ error: 'Failed to update invoice' });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Invoice not found' });
      }
      
      db.get('SELECT * FROM invoices WHERE id = ?', [id], (err, row) => {
        if (err) {
          console.error('Error fetching updated invoice:', err);
          return res.status(500).json({ error: 'Failed to fetch updated invoice' });
        }
        res.json(row);
      });
    });
  } catch (err) {
    console.error('Error updating invoice:', err);
    res.status(500).json({ error: 'Failed to update invoice' });
  }
});

module.exports = router; 