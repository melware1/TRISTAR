const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite database
const db = new sqlite3.Database(path.join(__dirname, 'tristar.db'), (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    addColumns();
  }
});

function addColumns() {
  db.serialize(() => {
    // Add serviceRequired column to customers table
    db.run(`ALTER TABLE customers ADD COLUMN serviceRequired TEXT`, (err) => {
      if (err) {
        console.error('Error adding serviceRequired column:', err.message);
      } else {
        console.log('Successfully added serviceRequired column');
      }
    });

    // Add partsNeeded column to customers table
    db.run(`ALTER TABLE customers ADD COLUMN partsNeeded TEXT`, (err) => {
      if (err) {
        console.error('Error adding partsNeeded column:', err.message);
      } else {
        console.log('Successfully added partsNeeded column');
      }
    });

    // Add status column to customers table
    db.run(`ALTER TABLE customers ADD COLUMN status TEXT DEFAULT 'pending'`, (err) => {
      if (err) {
        console.error('Error adding status column:', err.message);
      } else {
        console.log('Successfully added status column');
      }
    });

    // Add dateBooked column to customers table
    db.run(`ALTER TABLE customers ADD COLUMN dateBooked TEXT`, (err) => {
      if (err) {
        console.error('Error adding dateBooked column:', err.message);
      } else {
        console.log('Successfully added dateBooked column');
      }
    });
  });

  // Close the database connection
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed.');
    }
  });
} 