const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// Get all customers
router.get('/', authenticate, (req, res) => {
  db.all('SELECT * FROM customers ORDER BY created_at DESC', [], (err, customers) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(customers);
  });
});

// Get a single customer
router.get('/:id', authenticate, (req, res) => {
  db.get('SELECT * FROM customers WHERE id = ?', [req.params.id], (err, customer) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json(customer);
  });
});

// Create a new customer
router.post('/', authenticate, (req, res) => {
  const {
    customerName,
    phone,
    email,
    address,
    serviceRequired,
    partsNeeded,
    status,
    dateBooked
  } = req.body;

  if (!customerName) {
    return res.status(400).json({ error: 'Customer name is required' });
  }

  db.run(
    `INSERT INTO customers (
      customerName, phone, email, address, serviceRequired, 
      partsNeeded, status, dateBooked
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [customerName, phone, email, address, serviceRequired, partsNeeded, status, dateBooked],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        id: this.lastID,
        customerName,
        phone,
        email,
        address,
        serviceRequired,
        partsNeeded,
        status,
        dateBooked
      });
    }
  );
});

// Update a customer
router.put('/:id', authenticate, (req, res) => {
  const {
    customerName,
    phone,
    email,
    address,
    serviceRequired,
    partsNeeded,
    status,
    dateBooked
  } = req.body;

  if (!customerName) {
    return res.status(400).json({ error: 'Customer name is required' });
  }

  db.run(
    `UPDATE customers SET 
      customerName = ?,
      phone = ?,
      email = ?,
      address = ?,
      serviceRequired = ?,
      partsNeeded = ?,
      status = ?,
      dateBooked = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`,
    [customerName, phone, email, address, serviceRequired, partsNeeded, status, dateBooked, req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Customer not found' });
      res.json({
        id: req.params.id,
        customerName,
        phone,
        email,
        address,
        serviceRequired,
        partsNeeded,
        status,
        dateBooked
      });
    }
  );
});

// Delete a customer
router.delete('/:id', authenticate, (req, res) => {
  db.run('DELETE FROM customers WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Customer not found' });
    res.json({ message: 'Customer deleted successfully' });
  });
});

module.exports = router; 