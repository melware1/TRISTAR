const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// Get all workshop entries
router.get('/', authenticate, (req, res) => {
  db.all('SELECT * FROM workshop ORDER BY startDate DESC', [], (err, entries) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(entries);
  });
});

// Get today's workshop entries
router.get('/today', authenticate, (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  db.all(
    'SELECT * FROM workshop WHERE date(startDate) = ? ORDER BY startDate DESC',
    [today],
    (err, entries) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(entries);
    }
  );
});

// Get workshop statistics
router.get('/stats', authenticate, (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  db.all(
    `SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM workshop 
    WHERE date(startDate) = ?`,
    [today],
    (err, stats) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(stats[0]);
    }
  );
});

// Create new workshop entry
router.post('/', authenticate, (req, res) => {
  const {
    customerName,
    carMake,
    carModel,
    registrationNumber,
    serviceDescription,
    status,
    assignedTechnician,
    estimatedCompletion,
    notes
  } = req.body;

  if (!customerName || !carMake || !carModel || !registrationNumber || !serviceDescription) {
    return res.status(400).json({ error: 'Required fields are missing' });
  }

  db.run(
    `INSERT INTO workshop (
      customerName, carMake, carModel, registrationNumber, 
      serviceDescription, status, assignedTechnician, 
      estimatedCompletion, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      customerName, carMake, carModel, registrationNumber,
      serviceDescription, status || 'pending', assignedTechnician,
      estimatedCompletion, notes
    ],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        id: this.lastID,
        customerName,
        carMake,
        carModel,
        registrationNumber,
        serviceDescription,
        status: status || 'pending',
        assignedTechnician,
        estimatedCompletion,
        notes
      });
    }
  );
});

// Update workshop entry
router.put('/:id', authenticate, (req, res) => {
  const {
    customerName,
    carMake,
    carModel,
    registrationNumber,
    serviceDescription,
    status,
    assignedTechnician,
    estimatedCompletion,
    notes
  } = req.body;

  if (!customerName || !carMake || !carModel || !registrationNumber || !serviceDescription) {
    return res.status(400).json({ error: 'Required fields are missing' });
  }

  db.run(
    `UPDATE workshop SET 
      customerName = ?,
      carMake = ?,
      carModel = ?,
      registrationNumber = ?,
      serviceDescription = ?,
      status = ?,
      assignedTechnician = ?,
      estimatedCompletion = ?,
      notes = ?,
      updated_at = CURRENT_TIMESTAMP,
      completionDate = CASE WHEN ? = 'completed' THEN CURRENT_TIMESTAMP ELSE completionDate END
    WHERE id = ?`,
    [
      customerName, carMake, carModel, registrationNumber,
      serviceDescription, status, assignedTechnician,
      estimatedCompletion, notes, status, req.params.id
    ],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Workshop entry not found' });
      res.json({
        id: req.params.id,
        customerName,
        carMake,
        carModel,
        registrationNumber,
        serviceDescription,
        status,
        assignedTechnician,
        estimatedCompletion,
        notes
      });
    }
  );
});

// Delete workshop entry
router.delete('/:id', authenticate, (req, res) => {
  db.run('DELETE FROM workshop WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Workshop entry not found' });
    res.json({ message: 'Workshop entry deleted successfully' });
  });
});

module.exports = router; 