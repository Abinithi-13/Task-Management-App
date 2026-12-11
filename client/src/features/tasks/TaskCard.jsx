function displayDueDate(value) {
  if (!value) return 'No due date';
  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function TaskCard({ task, onEdit, onDelete }) {
  const id = task._id || task.id;
  return (
    <article className="task-card">
      <div className="task-card-main">
        <div className="task-title-row">
          <h3>{task.title}</h3>
          <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          <span className={`status-badge status-${task.status.toLowerCase().replace(' ', '-')}`}>
            {task.status}
          </span>
          <span>Due {displayDueDate(task.dueDate)}</span>
        </div>
      </div>
      <div className="task-actions">
        <button onClick={() => onEdit(task)} type="button">Edit</button>
        <button className="delete-action" onClick={() => onDelete(id)} type="button">Delete</button>
      </div>
    </article>
  );
}
