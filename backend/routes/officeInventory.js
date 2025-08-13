const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// Get all inventory items
router.get('/', authenticate, (req, res) => {
  db.all('SELECT * FROM office_inventory ORDER BY created_at DESC', [], (err, items) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(items);
  });
});

// Get inventory statistics
router.get('/stats', authenticate, (req, res) => {
  db.all(`
    SELECT 
      COUNT(*) as totalItems,
      SUM(quantity) as totalQuantity,
      SUM(quantity * unitPrice) as totalValue,
      COUNT(CASE WHEN quantity <= minimumStock THEN 1 END) as lowStockItems
    FROM office_inventory
  `, [], (err, stats) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(stats[0]);
  });
});

// Create new inventory item
router.post('/', authenticate, (req, res) => {
  const {
    itemName,
    category,
    quantity,
    unitPrice,
    supplier,
    location,
    minimumStock,
    notes
  } = req.body;

  if (!itemName || !category || !quantity || !unitPrice) {
    return res.status(400).json({ error: 'Required fields are missing' });
  }

  db.run(
    `INSERT INTO office_inventory (
      itemName, category, quantity, unitPrice, supplier,
      location, minimumStock, notes, lastRestocked
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
    [
      itemName, category, quantity, unitPrice, supplier,
      location, minimumStock, notes
    ],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        id: this.lastID,
        itemName,
        category,
        quantity,
        unitPrice,
        supplier,
        location,
        minimumStock,
        notes
      });
    }
  );
});

// Update inventory item
router.put('/:id', authenticate, (req, res) => {
  const {
    itemName,
    category,
    quantity,
    unitPrice,
    supplier,
    location,
    minimumStock,
    notes
  } = req.body;

  if (!itemName || !category || !quantity || !unitPrice) {
    return res.status(400).json({ error: 'Required fields are missing' });
  }

  db.run(
    `UPDATE office_inventory SET 
      itemName = ?,
      category = ?,
      quantity = ?,
      unitPrice = ?,
      supplier = ?,
      location = ?,
      minimumStock = ?,
      notes = ?,
      updated_at = CURRENT_TIMESTAMP,
      lastRestocked = CASE WHEN ? > quantity THEN CURRENT_TIMESTAMP ELSE lastRestocked END
    WHERE id = ?`,
    [
      itemName, category, quantity, unitPrice, supplier,
      location, minimumStock, notes, quantity, req.params.id
    ],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Inventory item not found' });
      res.json({
        id: req.params.id,
        itemName,
        category,
        quantity,
        unitPrice,
        supplier,
        location,
        minimumStock,
        notes
      });
    }
  );
});

// Delete inventory item
router.delete('/:id', authenticate, (req, res) => {
  db.run('DELETE FROM office_inventory WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Inventory item not found' });
    res.json({ message: 'Inventory item deleted successfully' });
  });
});

module.exports = router; 