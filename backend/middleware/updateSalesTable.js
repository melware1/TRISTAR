const db = require('../db');

function updateSalesTable() {
  db.serialize(() => {
    // Check if sales_old table exists, drop if yes
    db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='sales_old'", (err, row) => {
      if (err) {
        console.error('Error checking for sales_old table:', err.message);
        return;
      }
      if (row) {
        db.run('DROP TABLE sales_old', (err) => {
          if (err) {
            console.error('Error dropping existing sales_old table:', err.message);
            return;
          }
          console.log('Dropped existing sales_old table');
          renameAndMigrate();
        });
      } else {
        renameAndMigrate();
      }
    });

    function renameAndMigrate() {
      db.run('ALTER TABLE sales RENAME TO sales_old', (err) => {
        if (err) {
          console.error('Error renaming sales table:', err.message);
          return;
        }
        console.log('Renamed sales table to sales_old');

        // Create the new sales table with the correct schema
        db.run(`
          CREATE TABLE sales (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customerName TEXT NOT NULL,
            amount REAL NOT NULL,
            description TEXT,
            paymentMethod TEXT DEFAULT 'cash',
            notes TEXT,
            date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          )
        `, (err) => {
          if (err) {
            console.error('Error creating new sales table:', err.message);
            return;
          }
          console.log('Created new sales table');

          // Copy data from old table to new table, excluding customerName (set to empty string)
          db.run(`
            INSERT INTO sales (id, customerName, amount, description, paymentMethod, notes, date)
            SELECT id, '', amount, description, 'cash', notes, date FROM sales_old
          `, (err) => {
            if (err) {
              console.error('Error copying data to new sales table:', err.message);
              return;
            }
            console.log('Copied data to new sales table');

            // Drop the old sales table
            db.run('DROP TABLE sales_old', (err) => {
              if (err) {
                console.error('Error dropping old sales table:', err.message);
                return;
              }
              console.log('Dropped old sales table');
            });
          });
        });
      });
    }
  });
}

module.exports = updateSalesTable;
