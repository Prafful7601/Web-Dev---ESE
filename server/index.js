// index.js - the backend server (our "kitchen"). All routes live in this one file.

const express = require('express');      // web framework: receives requests, sends responses
const cors = require('cors');            // lets the React app (different port) call this API
const bcrypt = require('bcryptjs');      // scrambles (hashes) passwords
const jwt = require('jsonwebtoken');     // creates and checks login tokens
const db = require('./db');              // our SQLite database from db.js

const app = express();
const PORT = process.env.PORT || 4000;           // read from .env
const JWT_SECRET = process.env.JWT_SECRET;       // secret key used to sign tokens (from .env)

app.use(cors());          // allow requests from the frontend
app.use(express.json());  // turn incoming JSON text into a JavaScript object (req.body)
app.use((req, res, next) => { req.body = req.body || {}; next(); }); // no body sent? use {} so nothing crashes

// Helper: make a token that says "this is user number X", valid for 1 day
function makeToken(userId) {
  return jwt.sign({ userId: userId }, JWT_SECRET, { expiresIn: '1d' });
}

// ---------------- AUTH ROUTES ----------------

// Register: create a new user and send back a token
app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body; // data sent by the frontend

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  // Check if someone already took this username
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) {
    return res.status(400).json({ error: 'Username already taken' });
  }

  const hash = bcrypt.hashSync(password, 10); // scramble the password (10 = strength)
  const result = db
    .prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
    .run(username, hash); // "?" placeholders keep us safe from SQL injection

  res.status(201).json({ token: makeToken(result.lastInsertRowid) }); // 201 = created
});

// Login: check the password and send back a token
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);

  // compareSync hashes the typed password and compares it with the stored hash
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Wrong username or password' }); // 401 = not allowed
  }

  res.json({ token: makeToken(user.id) });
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
app.get('/api/tasks', auth, (req, res) => {
  const tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ?').all(req.userId);
  res.json(tasks);
});

// Add a new task for the logged-in user
app.post('/api/tasks', auth, (req, res) => {
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const result = db
    .prepare('INSERT INTO tasks (user_id, title) VALUES (?, ?)')
    .run(req.userId, title);

  // Read the new task back from the database and return it
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(task);
});

// Update a task's title and/or done status
app.put('/api/tasks/:id', auth, (req, res) => {
  // Find the task, but only if it belongs to this user
  const task = db
    .prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.userId);

  if (!task) {
    return res.status(404).json({ error: 'Task not found' }); // 404 = doesn't exist
  }

  // Use the new value if one was sent, otherwise keep the old one
  const title = req.body.title !== undefined ? req.body.title : task.title;
  const done = req.body.done !== undefined ? (req.body.done ? 1 : 0) : task.done;

  if (!title) {
    return res.status(400).json({ error: 'Title cannot be empty' });
  }

  db.prepare('UPDATE tasks SET title = ?, done = ? WHERE id = ?').run(title, done, task.id);

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(task.id);
  res.json(updated);
});

// Delete a task
app.delete('/api/tasks/:id', auth, (req, res) => {
  // Only delete if the task belongs to this user
  const result = db
    .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.userId);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json({ message: 'Task deleted' });
});

// Start listening for requests
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
