// Dashboard.jsx - the overview page: counts, completion rate, and the most recent tasks
import TaskList from './TaskList.jsx';

export default function Dashboard({ tasks, actions, onViewAll }) {
  // Work out the numbers from the task list (done is stored as 1 or 0)
  const total = tasks.length;
  const done = tasks.filter((t) => t.done === 1).length;
  const pending = total - done;
  const rate = total === 0 ? 0 : Math.round((done / total) * 100);

  // Newest first (a bigger id means it was added later), only the latest 5
  const recent = [...tasks].sort((a, b) => b.id - a.id).slice(0, 5);

  return (
    <>
      <div className="page-head">
        <h1>Dashboard</h1>
        <button className="btn btn-primary" onClick={actions.add}>
          Add task
        </button>
      </div>

      <div className="stats">
        <Stat label="Total" value={total} />
        <Stat label="Pending" value={pending} />
        <Stat label="Done" value={done} />
      </div>

      <section className="panel progress-card">
        <div className="progress-head">
          <span className="muted">Completion rate</span>
          <span className="progress-value">{rate}%</span>
        </div>
        <div className="bar">
          <div className="bar-fill" style={{ width: rate + '%' }} />
        </div>
        <p className="muted small">
          {done} of {total} {total === 1 ? 'task' : 'tasks'} done
        </p>
      </section>

      <div className="section-head">
        <h2>Recent tasks</h2>
        {total > 5 && (
          <button className="link" onClick={onViewAll}>
            View all
          </button>
        )}
      </div>

      {total === 0 ? (
        <div className="panel empty">
          <h3>No tasks yet</h3>
          <p className="muted">Add the first thing you need to do.</p>
          <button className="btn btn-primary" onClick={actions.add}>
            Add task
          </button>
        </div>
      ) : (
        <TaskList tasks={recent} actions={actions} />
      )}
    </>
  );
}

// One number card, e.g. "Total 12"
function Stat({ label, value }) {
  return (
    <div className="panel stat">
      <span className="muted">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
