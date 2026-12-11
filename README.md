# 📝 Task Manager with Login

A tiny app where you can **sign up, log in, and keep your own to-do list**.
Nobody else can see your tasks, only you.

### 🔗 Live demo: **https://client-one-phi-21.vercel.app**

| Part | Hosted on | Link |
|---|---|---|
| Frontend (React + Vite) | Vercel | https://client-one-phi-21.vercel.app |
| Backend API (Node + Express) | Render | https://web-dev-ese.onrender.com/api |
| Database (hosted SQLite / libSQL) | Turso | private |

> The backend is on Render's free plan, so it goes to sleep when nobody uses it.
> The **first** login after a break can take about 30 seconds. After that it's fast.

---

## 🚀 How to run it (do this first)

You need **Node.js** installed (version 22.9 or newer). Open **two** terminal windows.

**Terminal 1: start the backend (the kitchen)**
```bash
cd server
npm install        # only needed the first time
cp .env.example .env   # only needed the first time (creates the settings file)
npm start
```
You should see: `Server running at http://localhost:4000`

You don't need a Turso account to run it on your computer. If `TURSO_DATABASE_URL` is empty in `server/.env`,
the server keeps your data in a local file, `server/tasks.db`, which it creates automatically.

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
| 🧊 **Fridge**: where food is kept safe | **Database** (Turso / SQLite) | Turso online, or `server/tasks.db` locally |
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
- **Turso (libSQL)**: SQLite hosted on the internet. We use it in production so the data survives restarts and redeploys.
- **async / await**: talking to the database takes a moment (it may be on another computer), so we `await` the answer before carrying on.
- **SQL**: the language we use to talk to the database, e.g. `SELECT * FROM tasks`.
- **JSON**: the plain-text format the frontend and backend use to send data to each other, e.g. `{"title": "Buy milk"}`.
- **JWT (JSON Web Token)**: a signed "wristband" string that proves who you are, so you don't have to type your password every time.
- **Hashing (bcrypt)**: turning a password into scrambled text that **can't be turned back**. Like putting it through a blender.
- **Middleware**: a function that runs *before* a route. Ours is a security guard that checks your wristband.
- **localStorage**: a small storage box inside your browser that remembers things even after you refresh.
- **fetch()**: the built-in browser function the waiter uses to carry messages to the kitchen.

---

## ➕ What happens when I click "Add task"? (step by step)

Say you click **Add task**, type **"Buy milk"** in the pop-up box, and click **Add task** again.

1. **`client/src/TaskDialog.jsx`**: `handleSubmit` runs. It stops the page from reloading (`e.preventDefault()`) and hands the title to `handleSave` in **`client/src/Workspace.jsx`**.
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
   The task is now saved in the **fridge** (Turso, or `server/tasks.db` locally, set up by `server/db.js`).
7. The backend reads the new row back and replies with status `201` (Created):
   ```json
   {"id": 1, "user_id": 1, "title": "Buy milk", "done": 0}
   ```
8. Back in **`Workspace.jsx`**, the pop-up closes and `loadTasks()` asks the backend for the full list again (`GET /api/tasks`).
9. The new list is put into React state with `setTasks(data)`. React notices the change and **redraws the page**. "Buy milk" appears in the list, and the Dashboard numbers update. ✨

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
2. `App.jsx` saves the token (and your username, for the top bar) in **localStorage** so a refresh doesn't log you out, then shows the app.
3. Every request after that carries the token in the header: `Authorization: Bearer <token>`.
4. The `auth` middleware reads it, checks the signature, and finds your user id inside.
5. Every task query says `WHERE user_id = <your id>`, so **you only ever see your own tasks**.
6. **Log out** just deletes the token from localStorage. No wristband means no entry.

---

## 🗂️ What every file does

### Root
- `README.md`: this guide.

### `server/` (the kitchen)
- `server/index.js`: the Express server. Holds all the routes (register, login, and the task routes), the `auth` security guard, and an error handler that replies `500` if the database fails.
- `server/db.js`: connects to Turso (or the local `tasks.db` file if no Turso settings are set) and creates the `users` and `tasks` tables if they don't exist yet.
- `server/.env`: settings: `PORT` (4000), `JWT_SECRET` (the secret used to sign tokens), the Turso settings, and `CLIENT_ORIGIN`. Not uploaded to GitHub because it holds secrets.
- `server/.env.example`: a template for `.env`. Copy it to `.env` the first time you set up.
- `server/package.json`: lists the backend libraries and the `npm start` command.
- `server/tasks.db`: the local database file, used only when Turso isn't set up. It's created automatically the first time the server starts.

### `client/` (the waiter)
- `client/index.html`: the single HTML page. It has an empty `<div id="root">` that React fills in.
- `client/vite.config.js`: tells Vite we're using React and to run on port 5173.
- `client/package.json`: lists the frontend libraries and the `npm run dev` command.
- `client/src/main.jsx`: the starting point. Draws `<App />` into the page and loads the CSS.
- `client/public/logo.svg`: the app logo, shown in the browser tab.
- `client/src/App.jsx`: the boss. If you have a token it shows the app (`Workspace`), otherwise Login. Handles saving and clearing the token.
- `client/src/Login.jsx`: the login/register page with a toggle to switch between them.
- `client/src/Logo.jsx`: the purple "T" badge and the "TaskTrack" name, used in the top bar and on the login page.
- `client/src/Workspace.jsx`: everything after you log in. The top bar (logo, Dashboard/Tasks tabs, Log out), loads your tasks, and the add/tick/edit/delete actions.
- `client/src/Dashboard.jsx`: the overview page. Total/Pending/Done cards, completion rate bar, and your 5 most recent tasks.
- `client/src/Tasks.jsx`: the full task list, with All / Pending / Done filters.
- `client/src/TaskList.jsx`: the white card with one row per task (checkbox, title, status badge, Edit, Delete). Used by both pages.
- `client/src/TaskDialog.jsx`: the pop-up box for adding or renaming a task.
- `client/src/api.js`: one helper function that sends every request to the backend and attaches the token. The backend address comes from `VITE_API_URL`, or `http://localhost:4000/api` if it isn't set.
- `client/.env.example`: a template showing the `VITE_API_URL` setting.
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
- `500` Server Error: something broke on the server side (for example, the database couldn't be reached).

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
Want to wipe all users and tasks **locally**? Stop the server, delete `server/tasks.db`, and start it again. A new empty database is created automatically.
(This doesn't touch your Turso database online.)

---

## 🌍 Putting it online

The live app is split across three services:

| Part | Where it runs | Address |
|---|---|---|
| 🧑‍🍳 Frontend (`client/`) | **Vercel** | https://client-one-phi-21.vercel.app |
| 🔥 Backend (`server/`) | **Render** (Web Service) | https://web-dev-ese.onrender.com |
| 🧊 Database | **Turso** (hosted SQLite) | `libsql://...turso.io` (kept private) |

> 🔒 **Never put real secret values in this README, in `.env.example`, or anywhere in Git.**
> They only belong in the Render / Vercel dashboards and in your own local `server/.env`.

### Step 1: Create the Turso database
```bash
brew install tursodatabase/tap/turso      # install the Turso CLI (Mac)
turso auth signup                         # or: turso auth login
turso db create taskmanager               # create the database
turso db show taskmanager --url           # copy this → TURSO_DATABASE_URL
turso db tokens create taskmanager        # copy this → TURSO_AUTH_TOKEN
```
You don't need to create any tables. The server creates `users` and `tasks` itself the first time it starts.

### Step 2: Deploy the backend on Render
1. On https://render.com, click **New → Web Service** and pick this GitHub repo.
2. Fill in:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Under **Environment Variables**, add:

   | Key | What to put there |
   |---|---|
   | `JWT_SECRET` | A long random string. Make one with `openssl rand -hex 32` |
   | `CLIENT_ORIGIN` | `https://client-one-phi-21.vercel.app` (no slash at the end) |
   | `TURSO_DATABASE_URL` | The `libsql://...` address from Step 1 |
   | `TURSO_AUTH_TOKEN` | The token from Step 1 (a long string starting with `eyJ`) |

   Don't add `PORT`. Render sets it for you.
4. Deploy. In the **Logs** you should see `Server running at ...`.
   If you see `Could not connect to the database`, the Turso URL or token is wrong.

### Step 3: Point the frontend at the backend (Vercel)
1. In the Vercel project, go to **Settings → Environment Variables** and add:

   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://web-dev-ese.onrender.com/api` (note the `/api` at the end) |

2. Make sure **Settings → Build and Deployment → Root Directory** is `client`.
3. **Redeploy** (Deployments → ⋯ → Redeploy). `VITE_API_URL` is baked in when the site is built, so changing it does nothing until you redeploy.

### Step 4: Check it works
- Open https://web-dev-ese.onrender.com/api/tasks in a browser. You should see `{"error":"No token, please log in"}`. That means the backend is alive.
- Open https://client-one-phi-21.vercel.app, register, and add a task. Refresh: the task should still be there.

### Troubleshooting
| What you see | Likely cause |
|---|---|
| First request takes about 30 seconds | Render's free plan puts the server to sleep when idle. It wakes up on the next request. |
| "Failed to fetch" or a CORS error in the browser console | `CLIENT_ORIGIN` on Render doesn't exactly match the Vercel address, or `VITE_API_URL` is wrong or missing. Redeploy after fixing it. |
| Frontend still calls `localhost:4000` | `VITE_API_URL` wasn't set when Vercel built the site. Set it and redeploy. |
| `500 Something went wrong on the server` | Check Render's **Logs** for the real error. |
