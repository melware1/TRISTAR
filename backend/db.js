const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

// Connect to SQLite database
const db = new sqlite3.Database(path.join(__dirname, 'tristar.db'), (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    initializeDatabase();
  }
});

async function initializeDatabase() {
  // Create a hashed password for the default admin user
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('tristarsms', salt);

  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        email TEXT UNIQUE,
        role TEXT DEFAULT 'admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Check if default admin user exists
    db.get('SELECT id FROM users WHERE username = ?', ['tristar'], (err, user) => {
      if (err) {
        console.error('Error checking for admin user:', err.message);
        return;
      }
      
      // If admin user doesn't exist, create it
      if (!user) {
        db.run(
          'INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)',
          ['tristar', hashedPassword, 'admin', 'admin@tristar.com'],
          (err) => {
            if (err) {
              console.error('Error creating admin user:', err.message);
            } else {
              console.log('Default admin user created successfully');
            }
          }
        );
      }
    });

    // Check if customers table has 'name' column and rename it to 'customerName'
    db.all("PRAGMA table_info(customers)", [], (err, rows) => {
      if (err) {
        console.error('Error checking customers table schema:', err.message);
        return;
      }

      // If the table exists and has a 'name' column, rename it
      if (rows && Array.isArray(rows) && rows.some(row => row.name === 'name')) {
        db.run(`
          CREATE TABLE customers_new (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customerName TEXT NOT NULL,
            phone TEXT,
            email TEXT,
            address TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `, (err) => {
          if (err) {
            console.error('Error creating new customers table:', err.message);
            return;
          }

          // Copy data from old table to new table
          db.run(`
            INSERT INTO customers_new (
              id, customerName, phone, email, address, created_at, updated_at
            )
            SELECT 
              id, name, phoneNumber, email, address, createdAt, updatedAt
            FROM customers
          `, (err) => {
            if (err) {
              console.error('Error copying data to new customers table:', err.message);
              return;
            }

            // Drop old table and rename new table
            db.run('DROP TABLE customers', (err) => {
              if (err) {
                console.error('Error dropping old customers table:', err.message);
                return;
              }

              db.run('ALTER TABLE customers_new RENAME TO customers', (err) => {
                if (err) {
                  console.error('Error renaming new customers table:', err.message);
                } else {
                  console.log('Successfully migrated customers table');
                }
              });
            });
          });
        });
      } else {
        // Create customers table if it doesn't exist
        db.run(`
          CREATE TABLE IF NOT EXISTS customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customerName TEXT NOT NULL,
            phone TEXT,
            email TEXT,
            address TEXT,
            serviceRequired TEXT,
            partsNeeded TEXT,
            status TEXT DEFAULT 'pending',
            dateBooked TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        // Add new columns if they don't exist
        const newColumns = [
          { name: 'serviceRequired', type: 'TEXT' },
          { name: 'partsNeeded', type: 'TEXT' },
          { name: 'status', type: 'TEXT DEFAULT "pending"' },
          { name: 'dateBooked', type: 'TEXT' }
        ];

        newColumns.forEach(column => {
          if (!rows.some(row => row.name === column.name)) {
            db.run(`ALTER TABLE customers ADD COLUMN ${column.name} ${column.type}`, (err) => {
              if (err) {
                console.error(`Error adding column ${column.name}:`, err.message);
              } else {
                console.log(`Successfully added column ${column.name}`);
              }
            });
          }
        });
      }
    });

    // Sales table
    db.run(`
      CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customerName TEXT NOT NULL,
        amount REAL NOT NULL,
        description TEXT,
        paymentMethod TEXT DEFAULT 'cash',
        notes TEXT,
        date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Invoices table
    db.run(`
      CREATE TABLE IF NOT EXISTS invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sale_id INTEGER,
        invoice_number TEXT UNIQUE NOT NULL,
        amount REAL NOT NULL,
        tax REAL DEFAULT 0,
        discount REAL DEFAULT 0,
        total_amount REAL NOT NULL,
        status TEXT DEFAULT 'unpaid',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (sale_id) REFERENCES sales(id)
      )
    `);

    // Bank Balance table
    db.run(`
      CREATE TABLE IF NOT EXISTS bank_balance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        description TEXT
      )
    `);

    // Expenses table
    db.run(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        type TEXT NOT NULL,
        date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert initial bank balance if not exists
    db.get('SELECT COUNT(*) as count FROM bank_balance', [], (err, row) => {
      if (err) {
        console.error('Error checking bank balance:', err.message);
        return;
      }
      if (row.count === 0) {
        db.run('INSERT INTO bank_balance (amount, description) VALUES (?, ?)',
          [0, 'Initial balance'],
          (err) => {
            if (err) {
              console.error('Error inserting initial bank balance:', err.message);
            } else {
              console.log('Initial bank balance created successfully');
            }
          }
        );
      }
    });

    // Workshop table
    db.run(`
      CREATE TABLE IF NOT EXISTS workshop (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customerName TEXT NOT NULL,
        carMake TEXT NOT NULL,
        carModel TEXT NOT NULL,
        registrationNumber TEXT NOT NULL,
        serviceDescription TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        startDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completionDate TIMESTAMP,
        assignedTechnician TEXT,
        estimatedCompletion TEXT,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Office Inventory table
    db.run(`
      CREATE TABLE IF NOT EXISTS office_inventory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        itemName TEXT NOT NULL,
        category TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unitPrice REAL NOT NULL,
        supplier TEXT,
        location TEXT,
        minimumStock INTEGER DEFAULT 0,
        lastRestocked TIMESTAMP,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  });
}

module.exports = db;