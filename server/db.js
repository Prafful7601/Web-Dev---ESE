// db.js - sets up the database (our "fridge" where data is kept)
//
// In production we use Turso, a hosted version of SQLite (called libSQL) that lives
// on the internet, so the data survives restarts and redeploys.
// On your own computer, if the Turso settings are not set, we fall back to a plain
// local file called "tasks.db", so you can develop without a Turso account.

const { createClient } = require('@libsql/client'); // library that lets Node talk to Turso / SQLite

const db = process.env.TURSO_DATABASE_URL
  ? createClient({
      url: process.env.TURSO_DATABASE_URL,     // e.g. libsql://my-db-me.turso.io
      authToken: process.env.TURSO_AUTH_TOKEN, // the password for the Turso database
    })
  : createClient({ url: 'file:tasks.db' });    // local file in the server/ folder

// Create the two tables, but only if they are not already there.
// Talking to Turso goes over the internet, so this is async: index.js waits for
// "ready" to finish before it starts accepting requests.
const ready = db.batch(
  [
    `CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT, -- unique number for each user
      username      TEXT UNIQUE NOT NULL,              -- no two users can share a name
      password_hash TEXT NOT NULL                      -- scrambled password, never the real one
    )`,
    `CREATE TABLE IF NOT EXISTS tasks (
      id      INTEGER PRIMARY KEY AUTOINCREMENT, -- unique number for each task
      user_id INTEGER NOT NULL,                  -- which user owns this task
      title   TEXT NOT NULL,                     -- the task text, e.g. "Buy milk"
      done    INTEGER NOT NULL DEFAULT 0         -- 0 = not done, 1 = done (SQLite has no true/false)
    )`,
  ],
  'write'
);

// Share the database connection (and the "tables are ready" promise) with index.js
module.exports = { db, ready };
