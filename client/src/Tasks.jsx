// Tasks.jsx - shows the logged-in user's tasks and lets them add, edit, tick and delete
import { useState, useEffect } from 'react';
import { request } from './api.js';

export default function Tasks({ onLogout }) {
  const [tasks, setTasks] = useState([]);       // list of tasks from the backend
  const [newTitle, setNewTitle] = useState(''); // text in the "add task" box
  const [error, setError] = useState('');       // error message to show (if any)

  // Load tasks from the backend
  async function loadTasks() {
    try {
      const data = await request('/tasks');
      setTasks(data);
    } catch (err) {
      onLogout(); // token is bad or expired -> go back to Login
    }
  }

  // useEffect with [] runs once, when this page first appears
  useEffect(() => {
    loadTasks();
  }, []);

  // Add a new task
  async function handleAdd(e) {
    e.preventDefault(); // stop page reload
    setError('');
    try {
      await request('/tasks', 'POST', { title: newTitle });
      setNewTitle(''); // clear the input box
      loadTasks();     // fetch the fresh list from the backend
    } catch (err) {
      setError(err.message);
    }
  }

  // Tick / untick the checkbox
  async function handleToggle(task) {
    await request('/tasks/' + task.id, 'PUT', { done: !task.done });
    loadTasks();
  }

  // Edit the title using the browser's simple prompt box
  async function handleEdit(task) {
    const title = prompt('Edit task:', task.title);
    if (!title) return; // user pressed Cancel or left it empty
    await request('/tasks/' + task.id, 'PUT', { title: title });
    loadTasks();
  }

  // Delete a task
  async function handleDelete(task) {
    await request('/tasks/' + task.id, 'DELETE');
    loadTasks();
  }

  return (
    <div className="card">
      <div className="header">
        <h1>My Tasks</h1>
        <button onClick={onLogout}>Logout</button>
      </div>

      <form onSubmit={handleAdd} className="row">
        <input
          placeholder="What do you need to do?"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      {error && <p className="error">{error}</p>}

      {tasks.length === 0 && <p>No tasks yet.</p>}

      <ul>
        {/* Draw one <li> for every task. "key" helps React track each item. */}
        {tasks.map((task) => (
          <li key={task.id}>
            <input
              type="checkbox"
              checked={task.done === 1}          // SQLite stores done as 1 or 0
              onChange={() => handleToggle(task)}
            />
            <span className={task.done === 1 ? 'done' : ''}>{task.title}</span>
            <button onClick={() => handleEdit(task)}>Edit</button>
            <button onClick={() => handleDelete(task)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
