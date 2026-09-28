# 📝 Task Manager with Login

A tiny app where you can **sign up, log in, and keep your own to-do list**.
Nobody else can see your tasks, only you.

---

## 🚀 How to run it (do this first)

You need **Node.js** installed (version 22 or newer). Open **two** terminal windows.

**Terminal 1: start the backend (the kitchen)**
```bash
cd server
npm install        # only needed the first time
cp .env.example .env   # only needed the first time (creates the settings file)
npm start
```
You should see: `Server running at http://localhost:4000`

**Terminal 2: start the frontend (the waiter)**
```bash
cd client
npm install        # only needed the first time
npm run dev
```

Now open **http://localhost:5173** in your browser. 🎉

| What | Address |
|------|---------|
| Frontend (the website you click on) | http://localhost:5173 |
| Backend (the API) | http://localhost:4000/api |

To stop either one, click its terminal and press `Ctrl + C`.

---

## 🍽️ The big picture: a restaurant

Think of the app as a restaurant:

| Restaurant | In our app | Folder |
|---|---|---|
| 🧑‍🍳 **Waiter**: takes your order, brings back your food | **Frontend** (React) | `client/` |
| 🔥 **Kitchen**: does the real work | **Backend** (Node + Express) | `server/` |
| 🧊 **Fridge**: where food is kept safe | **Database** (SQLite) | `server/tasks.db` |
| 🎟️ **Wristband**: proves you paid to get in | **JWT token** | saved in your browser |

You never walk into the kitchen yourself. You tell the waiter, the waiter tells the kitchen,
the kitchen goes to the fridge, and the waiter brings the answer back to your table (the screen).

---

## 📚 The words, in one line each

- **React**: a tool for building the web page out of small reusable pieces called *components* (like LEGO bricks).
- **Vite**: the helper that runs the React app on your computer while you're building it, and refreshes the page when you save.
- **Node.js**: lets JavaScript run on a computer (the server), not just inside a browser.
- **Express**: a small Node library that makes it easy to say "when someone visits *this* address, do *that*".
- **API**: the menu of things the frontend is allowed to ask the backend for (like `GET /api/tasks`).
- **SQLite**: a database that is just **one file** (`tasks.db`). Nothing to install or set up.
- **SQL**: the language we use to talk to the database, e.g. `SELECT * FROM tasks`.
- **JSON**: the plain-text format the frontend and backend use to send data to each other, e.g. `{"title": "Buy milk"}`.
- **JWT (JSON Web Token)**: a signed "wristband" string that proves who you are, so you don't have to type your password every time.
- **Hashing (bcrypt)**: turning a password into scrambled text that **can't be turned back**. Like putting it through a blender.
- **Middleware**: a function that runs *before* a route. Ours is a security guard that checks your wristband.
- **localStorage**: a small storage box inside your browser that remembers things even after you refresh.
- **fetch()**: the built-in browser function the waiter uses to carry messages to the kitchen.

---

## ➕ What happens when I click "Add task"? (step by step)

Say you type **"Buy milk"** and click **Add**.

1. **`client/src/Tasks.jsx`**: the `handleAdd` function runs. It stops the page from reloading (`e.preventDefault()`).
2. It calls `request('/tasks', 'POST', { title: 'Buy milk' })` from **`client/src/api.js`**.
3. **`api.js`** takes your token out of `localStorage` and sends this to the backend using `fetch()`:
   ```
   POST http://localhost:4000/api/tasks
   Headers:  Content-Type: application/json
             Authorization: Bearer eyJhbGciOi...   ← your wristband
   Body:     {"title":"Buy milk"}
   ```
4. **`server/index.js`**: Express receives it. `express.json()` turns the body text into a JavaScript object (`req.body`).
5. The **`auth` middleware** (security guard) checks the token with `jwt.verify()`.
   - Fake or missing? ❌ It replies `401` and stops there.
   - Valid? ✅ It reads your user id from inside the token and puts it on `req.userId`.
6. The `POST /api/tasks` route runs. If the title is empty it replies `400`. Otherwise it runs this SQL:
   ```sql
   INSERT INTO tasks (user_id, title) VALUES (1, 'Buy milk')
   ```
   The task is now saved in the **fridge** (`server/tasks.db`, set up by `server/db.js`).
7. The backend reads the new row back and replies with status `201` (Created):
   ```json
   {"id": 1, "user_id": 1, "title": "Buy milk", "done": 0}
   ```
8. Back in **`Tasks.jsx`**, the input box is cleared and `loadTasks()` asks the backend for the full list again (`GET /api/tasks`).
9. The new list is put into React state with `setTasks(data)`. React notices the change and **redraws the list**. "Buy milk" appears on your screen. ✨

Ticking the checkbox, editing, and deleting work the same way. They just use `PUT` or `DELETE` instead of `POST`.

---

## 🔐 How login works

### Why do we hash passwords?
If we saved your real password and someone stole the database, they'd know it.
So when you register, **bcrypt blends your password** into something like
`$2b$10$Xk3...`. You can't un-blend a smoothie, so the real password is never stored.

When you log in, bcrypt blends what you typed **the same way** and checks whether the two smoothies match.

### What is a token?
After you log in, the backend gives you a **token**. It's like a festival **wristband**:
- It says *"this is user number 1"*.
- It's **signed** with a secret (`JWT_SECRET` in `server/.env`), which only the kitchen knows. If anyone changes it, the signature breaks and the kitchen rejects it.
- It **expires after 1 day**.

### How does the app know who I am?
1. You log in → backend checks your password → sends back a token.
2. `App.jsx` saves the token in **localStorage** (so a refresh doesn't log you out) and switches to the Tasks page.
3. Every request after that carries the token in the header: `Authorization: Bearer <token>`.
4. The `auth` middleware reads it, checks the signature, and finds your user id inside.
5. Every task query says `WHERE user_id = <your id>`, so **you only ever see your own tasks**.
6. **Logout** just deletes the token from localStorage. No wristband means no entry.

---

## 🗂️ What every file does

### Root
- `README.md`: this guide.

### `server/` (the kitchen)
- `server/index.js`: the Express server. Holds all the routes (register, login, and the task routes) plus the `auth` security guard.
- `server/db.js`: opens the SQLite file and creates the `users` and `tasks` tables if they don't exist yet.
- `server/.env`: settings: `PORT` (4000) and `JWT_SECRET` (the secret used to sign tokens). Not uploaded to GitHub because it holds a secret.
- `server/.env.example`: a template for `.env`. Copy it to `.env` the first time you set up.
- `server/package.json`: lists the backend libraries and the `npm start` command.
- `server/tasks.db`: the database file itself. It's created automatically the first time the server starts.

### `client/` (the waiter)
- `client/index.html`: the single HTML page. It has an empty `<div id="root">` that React fills in.
- `client/vite.config.js`: tells Vite we're using React and to run on port 5173.
- `client/package.json`: lists the frontend libraries and the `npm run dev` command.
- `client/src/main.jsx`: the starting point. Draws `<App />` into the page and loads the CSS.
- `client/src/App.jsx`: the boss. If you have a token it shows Tasks, otherwise Login. Handles saving and clearing the token.
- `client/src/Login.jsx`: the login/register form with a toggle to switch between them.
- `client/src/Tasks.jsx`: the task list page. Add, tick, edit, delete, and logout.
- `client/src/api.js`: one helper function that sends every request to the backend and attaches the token.
- `client/src/index.css`: all the styling for the whole app.

---

## 🛣️ The API menu

| Method | Address | What it does | Needs token? |
|---|---|---|---|
| POST | `/api/auth/register` | Create an account, get a token | No |
| POST | `/api/auth/login` | Log in, get a token | No |
| GET | `/api/tasks` | Get **my** tasks | Yes |
| POST | `/api/tasks` | Add a task | Yes |
| PUT | `/api/tasks/:id` | Change a task's title or done status | Yes |
| DELETE | `/api/tasks/:id` | Delete a task | Yes |

**Error codes you might see:**
- `400` Bad Request: you forgot something (e.g. an empty title, or the username is already taken).
- `401` Unauthorized: wrong password, or a missing or bad token.
- `404` Not Found: that task doesn't exist, or it isn't yours.

### Try the API from a terminal (optional)
```bash
# Register
curl -X POST http://localhost:4000/api/auth/register -H "Content-Type: application/json" -d '{"username":"alice","password":"pass123"}'

# Log in (copy the token from the reply)
curl -X POST http://localhost:4000/api/auth/login -H "Content-Type: application/json" -d '{"username":"alice","password":"pass123"}'

# Add a task (paste your token after "Bearer ")
curl -X POST http://localhost:4000/api/tasks -H "Authorization: Bearer PASTE_TOKEN_HERE" -H "Content-Type: application/json" -d '{"title":"Buy milk"}'

# See your tasks
curl http://localhost:4000/api/tasks -H "Authorization: Bearer PASTE_TOKEN_HERE"
```

---

## 🧹 Start fresh
Want to wipe all users and tasks? Stop the server, delete `server/tasks.db`, and start it again. A new empty database is created automatically.
