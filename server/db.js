// db.js - sets up the SQLite database (our "fridge" where data is kept)

const Database = require('better-sqlite3'); // library that lets Node talk to SQLite
const path = require('path');               // built-in Node helper for file paths

// Open (or create, if it doesn't exist yet) the file "tasks.db" next to this file
const db = new Database(path.join(__dirname, 'tasks.db'));

// Create the two tables, but only if they are not already there
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT, -- unique number for each user
    username      TEXT UNIQUE NOT NULL,              -- no two users can share a name
    password_hash TEXT NOT NULL                      -- scrambled password, never the real one
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id      INTEGER PRIMARY KEY AUTOINCREMENT, -- unique number for each task
    user_id INTEGER NOT NULL,                  -- which user owns this task
    title   TEXT NOT NULL,                     -- the task text, e.g. "Buy milk"
    done    INTEGER NOT NULL DEFAULT 0         -- 0 = not done, 1 = done (SQLite has no true/false)
  );
`);

// Share this database connection with index.js
module.exports = db;
