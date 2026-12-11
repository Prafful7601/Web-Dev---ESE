// index.js - the backend server (our "kitchen"). All routes live in this one file.

const express = require('express');      // web framework: receives requests, sends responses
const cors = require('cors');            // lets the React app (different address) call this API
const bcrypt = require('bcryptjs');      // scrambles (hashes) passwords
const jwt = require('jsonwebtoken');     // creates and checks login tokens
const { db, ready } = require('./db');   // our database (Turso, or a local file) from db.js

const app = express();
const PORT = process.env.PORT || 4000;           // read from .env (Render sets this for us)
const JWT_SECRET = process.env.JWT_SECRET;       // secret key used to sign tokens (from .env)

// CORS: if CLIENT_ORIGIN is set (e.g. https://my-app.vercel.app), only that website may
// call this API. If it is not set (local development), any website may.
// You can list several origins separated by commas.
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN;
app.use(cors(CLIENT_ORIGIN ? { origin: CLIENT_ORIGIN.split(',').map((o) => o.trim()) } : undefined));

app.use(express.json());  // turn incoming JSON text into a JavaScript object (req.body)
app.use((req, res, next) => { req.body = req.body || {}; next(); }); // no body sent? use {} so nothing crashes

// Helper: make a token that says "this is user number X", valid for 1 day
function makeToken(userId) {
  return jwt.sign({ userId: userId }, JWT_SECRET, { expiresIn: '1d' });
}

// Talking to the database is now "async": we send a question and `await` the answer.
// db.execute({ sql, args }) returns a result where:
//   result.rows            = the rows a SELECT found (result.rows[0] is the first one)
//   result.lastInsertRowid = the id of a row we just INSERTed (a BigInt, so we use Number(...))
//   result.rowsAffected    = how many rows an UPDATE or DELETE changed
// If a database call fails, Express 5 passes the error to the error handler at the
// bottom of this file, which replies 500 instead of crashing the server.

// ---------------- AUTH ROUTES ----------------

// Register: create a new user and send back a token
app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body; // data sent by the frontend

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  // Check if someone already took this username
  const existing = await db.execute({
    sql: 'SELECT id FROM users WHERE username = ?',
    args: [username],
  });
  if (existing.rows[0]) {
    return res.status(400).json({ error: 'Username already taken' });
  }

  const hash = bcrypt.hashSync(password, 10); // scramble the password (10 = strength)
  const result = await db.execute({
    sql: 'INSERT INTO users (username, password_hash) VALUES (?, ?)',
    args: [username, hash], // "?" placeholders keep us safe from SQL injection
  });

  const userId = Number(result.lastInsertRowid); // BigInt -> normal number
  res.status(201).json({ token: makeToken(userId) }); // 201 = created
});

// Login: check the password and send back a token
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const result = await db.execute({
    sql: 'SELECT * FROM users WHERE username = ?',
    args: [username],
  });
  const user = result.rows[0];

  // compareSync hashes the typed password and compares it with the stored hash
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Wrong username or password' }); // 401 = not allowed
  }

  res.json({ token: makeToken(Number(user.id)) });
});

// ---------------- AUTH MIDDLEWARE ----------------
// A "security guard" that runs before every /api/tasks route.
// It reads the token from the header "Authorization: Bearer <token>".
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.split(' ')[1]; // take the part after "Bearer"

  if (!token) {
    return res.status(401).json({ error: 'No token, please log in' });
  }

  try {
    const data = jwt.verify(token, JWT_SECRET); // throws an error if fake or expired
    req.userId = data.userId;                   // remember who is logged in
    next();                                     // let the request continue to the route
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// ---------------- TASK ROUTES (all protected by auth) ----------------

// Get all tasks that belong to the logged-in user
app.get('/api/tasks', auth, async (req, res) => {
  const result = await db.execute({
    sql: 'SELECT * FROM tasks WHERE user_id = ?',
    args: [req.userId],
  });
  res.json(result.rows);
});

// Add a new task for the logged-in user
app.post('/api/tasks', auth, async (req, res) => {
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const result = await db.execute({
    sql: 'INSERT INTO tasks (user_id, title) VALUES (?, ?)',
    args: [req.userId, title],
  });

  // Read the new task back from the database and return it
  const created = await db.execute({
    sql: 'SELECT * FROM tasks WHERE id = ?',
    args: [Number(result.lastInsertRowid)],
  });
  res.status(201).json(created.rows[0]);
});

// Update a task's title and/or done status
app.put('/api/tasks/:id', auth, async (req, res) => {
  // Find the task, but only if it belongs to this user
  const found = await db.execute({
    sql: 'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
    args: [req.params.id, req.userId],
  });
  const task = found.rows[0];

  if (!task) {
    return res.status(404).json({ error: 'Task not found' }); // 404 = doesn't exist
  }

  // Use the new value if one was sent, otherwise keep the old one
  const title = req.body.title !== undefined ? req.body.title : task.title;
  const done = req.body.done !== undefined ? (req.body.done ? 1 : 0) : task.done;

  if (!title) {
    return res.status(400).json({ error: 'Title cannot be empty' });
  }

  await db.execute({
    sql: 'UPDATE tasks SET title = ?, done = ? WHERE id = ?',
    args: [title, done, task.id],
  });

  const updated = await db.execute({
    sql: 'SELECT * FROM tasks WHERE id = ?',
    args: [task.id],
  });
  res.json(updated.rows[0]);
});

// Delete a task
app.delete('/api/tasks/:id', auth, async (req, res) => {
  // Only delete if the task belongs to this user
  const result = await db.execute({
    sql: 'DELETE FROM tasks WHERE id = ? AND user_id = ?',
    args: [req.params.id, req.userId],
  });

  if (result.rowsAffected === 0) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json({ message: 'Task deleted' });
});

// ---------------- ERROR HANDLER ----------------
// If anything above throws (for example the database is unreachable), Express 5 sends
// the error here. We log it for ourselves and reply 500 with a short message.
// (Errors that already carry a 4xx status, like a badly formatted JSON body, keep it.)
app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    error: status === 500 ? 'Something went wrong on the server' : 'Bad request', // 500 = server error
  });
});

// Make sure the tables exist, then start listening for requests
ready
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Could not connect to the database:', err);
    process.exit(1); // stop, so the problem is obvious (e.g. wrong Turso URL or token)
  });
