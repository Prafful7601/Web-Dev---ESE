// Workspace.jsx - everything you see after logging in:
// the top bar, the current page (Dashboard or Tasks), and the add/edit task dialog.
// It loads the tasks once and shares them with both pages.
import { useState, useEffect } from 'react';
import { request } from './api.js';
import Logo from './Logo.jsx';
import Dashboard from './Dashboard.jsx';
import Tasks from './Tasks.jsx';
import TaskDialog from './TaskDialog.jsx';

export default function Workspace({ username, onLogout }) {
  const [page, setPage] = useState('dashboard'); // which tab is open: 'dashboard' or 'tasks'
  const [tasks, setTasks] = useState([]);        // list of tasks from the backend
  const [loading, setLoading] = useState(true);  // true until the first load finishes
  const [error, setError] = useState('');        // error message to show (if any)
  const [dialog, setDialog] = useState(null);    // null = closed, {} = add, {task} = edit

  // Load tasks from the backend
  async function loadTasks() {
    try {
      const data = await request('/tasks');
      setTasks(data);
      setLoading(false);
    } catch (err) {
      onLogout(); // token is bad or expired -> go back to Login
    }
  }

  // useEffect with [] runs once, when this page first appears
  useEffect(() => {
    loadTasks();
  }, []);

  // Run a change on the backend, then reload the list. Shows the error if it fails.
  async function change(path, method, body) {
    setError('');
    try {
      await request(path, method, body);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  // Save from the dialog: add a new task, or rename an existing one
  async function handleSave(title) {
    if (dialog.task) {
      await request('/tasks/' + dialog.task.id, 'PUT', { title: title });
    } else {
      await request('/tasks', 'POST', { title: title });
    }
    setDialog(null);
    await loadTasks();
  }

  // Actions the pages can use
  const actions = {
    add: () => setDialog({}),
    edit: (task) => setDialog({ task: task }),
    toggle: (task) => change('/tasks/' + task.id, 'PUT', { done: !task.done }),
    remove: (task) => {
      if (confirm(`Delete "${task.title}"?`)) change('/tasks/' + task.id, 'DELETE');
    },
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Logo />

          <nav className="tabs">
            <button
              className={page === 'dashboard' ? 'tab active' : 'tab'}
              onClick={() => setPage('dashboard')}
            >
              Dashboard
            </button>
            <button
              className={page === 'tasks' ? 'tab active' : 'tab'}
              onClick={() => setPage('tasks')}
            >
              Tasks
            </button>
          </nav>

          <div className="user">
            {username && <span className="muted">{username}</span>}
            <button className="btn btn-outline" onClick={onLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        {error && <p className="error banner">{error}</p>}

        {loading ? (
          <p className="muted">Loading…</p>
        ) : page === 'dashboard' ? (
          <Dashboard tasks={tasks} actions={actions} onViewAll={() => setPage('tasks')} />
        ) : (
          <Tasks tasks={tasks} actions={actions} />
        )}
      </main>

      {dialog && (
        <TaskDialog task={dialog.task} onSave={handleSave} onClose={() => setDialog(null)} />
      )}
    </>
  );
}
