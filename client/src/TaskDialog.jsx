// TaskDialog.jsx - a pop-up box to add a new task or rename an existing one
import { useState, useEffect } from 'react';

export default function TaskDialog({ task, onSave, onClose }) {
  const [title, setTitle] = useState(task ? task.title : ''); // text in the box
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Close the dialog when Escape is pressed
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey); // clean up when it closes
  }, [onClose]);

  async function handleSubmit(e) {
    e.preventDefault(); // stop page reload
    if (!title.trim()) {
      setError('Please type a task');
      return;
    }
    setBusy(true);
    try {
      await onSave(title.trim());
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    // Clicking the dark background closes the dialog; clicks inside the box don't
    <div className="overlay" onMouseDown={onClose}>
      <form
        className="panel dialog"
        onSubmit={handleSubmit}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
      >
        <h2 id="dialog-title">{task ? 'Edit task' : 'Add task'}</h2>

        <label className="field">
          <span>Task</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Buy milk"
            autoFocus
          />
        </label>

        {error && <p className="error">{error}</p>}

        <div className="dialog-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : task ? 'Save' : 'Add task'}
          </button>
        </div>
      </form>
    </div>
  );
}
