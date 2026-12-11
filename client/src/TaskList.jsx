// TaskList.jsx - a white card with one row per task (used by Dashboard and Tasks)
export default function TaskList({ tasks, actions }) {
  return (
    <ul className="panel task-list">
      {/* Draw one <li> for every task. "key" helps React track each item. */}
      {tasks.map((task) => (
        <li key={task.id} className="task">
          <label className="task-main">
            <input
              type="checkbox"
              checked={task.done === 1}          // the database stores done as 1 or 0
              onChange={() => actions.toggle(task)}
            />
            <span className={task.done === 1 ? 'task-title done' : 'task-title'}>
              {task.title}
            </span>
          </label>

          <span className={task.done === 1 ? 'badge badge-done' : 'badge'}>
            {task.done === 1 ? 'Done' : 'Pending'}
          </span>

          <div className="task-actions">
            <button className="btn btn-ghost" onClick={() => actions.edit(task)}>
              Edit
            </button>
            <button className="btn btn-ghost danger" onClick={() => actions.remove(task)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
