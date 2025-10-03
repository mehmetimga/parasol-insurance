import fp from 'fastify-plugin';
import Database from 'better-sqlite3';
import fs from 'node:fs/promises';

async function sqliteConnection(fastify, options) {
  // Create in-memory database
  const db = new Database(':memory:');
  
  // Read the SQL import file
  const file = await fs.readFile('./import.sql');
  const sqlContent = file.toString();
  
  const createTable = `CREATE TABLE IF NOT EXISTS claim(
    id INTEGER PRIMARY KEY,
    claim_number TEXT NOT NULL,
    category TEXT NOT NULL,
    policy_number TEXT NOT NULL,
    inception_date DATETIME NOT NULL,
    client_name TEXT NOT NULL,
    email_address TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    summary TEXT NOT NULL,
    location TEXT NOT NULL,
    claim_time TEXT NOT NULL,
    sentiment TEXT NOT NULL,
    status TEXT NOT NULL
  )`;

  try {
    // Create the table
    db.exec(createTable);
    console.log('✅ Claims table created');

    // Better SQL parsing - handle multi-line INSERT statements
    const insertStatements = sqlContent
      .split(/^INSERT INTO/gim)  // Split by INSERT INTO at line start
      .filter(s => s.trim())      // Remove empty strings
      .map(s => 'INSERT INTO' + s); // Add INSERT INTO back
    
    // Execute INSERT statements
    let count = 0;
    for (const stmt of insertStatements) {
      if (!stmt.toUpperCase().includes('INSERT INTO CLAIM')) continue;
      
      try {
        // Find the actual end of the statement (semicolon not in quotes)
        let endIndex = -1;
        let inQuote = false;
        let quoteChar = null;
        
        for (let i = 0; i < stmt.length; i++) {
          const char = stmt[i];
          const nextChar = stmt[i + 1];
          
          if (!inQuote && (char === "'" || char === '"')) {
            inQuote = true;
            quoteChar = char;
          } else if (inQuote && char === quoteChar) {
            // Check for escaped quotes (two single quotes)
            if (char === "'" && nextChar === "'") {
              i++; // Skip the next quote
            } else {
              inQuote = false;
              quoteChar = null;
            }
          } else if (!inQuote && char === ';') {
            endIndex = i;
            break;
          }
        }
        
        const finalStmt = endIndex > -1 ? stmt.substring(0, endIndex + 1) : stmt;
        if (finalStmt.trim()) {
          db.exec(finalStmt);
          count++;
          console.log(`  ✓ Loaded claim #${count}`);
        }
      } catch (err) {
        console.error('Error executing INSERT:', err.message);
      }
    }
    
    console.log(`✅ Inserted ${count} insurance claims`);
    
    // Verify data was loaded
    const rowCount = db.prepare('SELECT COUNT(*) as count FROM claim').get();
    console.log(`📊 Total claims in database: ${rowCount.count}`);
    
  } catch (err) {
    console.error('Database initialization error:', err);
  }

  // Create wrapper to maintain compatibility with existing callback-style code
  const dbWrapper = {
    all: function(sql, ...args) {
      // Handle different call signatures:
      // all(sql, callback)
      // all(sql, params, callback)
      let params = [];
      let callback = null;
      
      if (args.length === 1 && typeof args[0] === 'function') {
        callback = args[0];
      } else if (args.length === 2) {
        params = Array.isArray(args[0]) ? args[0] : [args[0]];
        callback = args[1];
      } else if (args.length > 0 && typeof args[args.length - 1] === 'function') {
        callback = args[args.length - 1];
        params = args.slice(0, -1);
      }
      
      try {
        const stmt = db.prepare(sql);
        const rows = params.length > 0 ? stmt.all(...params) : stmt.all();
        
        if (callback) {
          // Call callback async to match sqlite3 behavior
          process.nextTick(() => callback(null, rows));
        }
        return rows;
      } catch (err) {
        if (callback) {
          process.nextTick(() => callback(err, null));
        } else {
          throw err;
        }
      }
    },
    
    get: function(sql, ...args) {
      let params = [];
      let callback = null;
      
      if (args.length === 1 && typeof args[0] === 'function') {
        callback = args[0];
      } else if (args.length === 2) {
        params = Array.isArray(args[0]) ? args[0] : [args[0]];
        callback = args[1];
      }
      
      try {
        const stmt = db.prepare(sql);
        const row = params.length > 0 ? stmt.get(...params) : stmt.get();
        
        if (callback) {
          process.nextTick(() => callback(null, row));
        }
        return row;
      } catch (err) {
        if (callback) {
          process.nextTick(() => callback(err, null));
        } else {
          throw err;
        }
      }
    },
    
    run: function(sql, ...args) {
      let params = [];
      let callback = null;
      
      if (args.length === 1 && typeof args[0] === 'function') {
        callback = args[0];
      } else if (args.length === 2) {
        params = Array.isArray(args[0]) ? args[0] : [args[0]];
        callback = args[1];
      }
      
      try {
        const stmt = db.prepare(sql);
        const result = params.length > 0 ? stmt.run(...params) : stmt.run();
        
        if (callback) {
          process.nextTick(() => callback(null, result));
        }
        return result;
      } catch (err) {
        if (callback) {
          process.nextTick(() => callback(err, null));
        } else {
          throw err;
        }
      }
    },
    
    close: () => {
      db.close();
    }
  };

  fastify.decorate('sqlite', dbWrapper);
}

export default fp(sqliteConnection, {
  name: 'sqlite-connector'
});