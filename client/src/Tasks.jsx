// Tasks.jsx - the full task list, with All / Pending / Done filters
import { useState } from 'react';
import TaskList from './TaskList.jsx';

const FILTERS = ['All', 'Pending', 'Done'];

export default function Tasks({ tasks, actions }) {
  const [filter, setFilter] = useState('All'); // which filter button is selected

  // Only keep the tasks that match the selected filter (done is stored as 1 or 0)
  const shown = tasks.filter((t) =>
    filter === 'All' ? true : filter === 'Done' ? t.done === 1 : t.done === 0
  );

  return (
    <>
      <div className="page-head">
        <h1>Tasks</h1>
        <button className="btn btn-primary" onClick={actions.add}>
          Add task
        </button>
      </div>

      <div className="filters">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={filter === f ? 'chip active' : 'chip'}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="panel empty">
          {tasks.length === 0 ? (
            <>
              <h3>No tasks yet</h3>
              <p className="muted">Add the first thing you need to do.</p>
              <button className="btn btn-primary" onClick={actions.add}>
                Add task
              </button>
            </>
          ) : (
            <>
              <h3>Nothing here</h3>
              <p className="muted">No {filter.toLowerCase()} tasks right now.</p>
            </>
          )}
        </div>
      ) : (
        <TaskList tasks={shown} actions={actions} />
      )}
    </>
  );
}
