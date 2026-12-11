import TaskCard from './TaskCard.jsx';

export default function TaskList({ tasks, loading, error, pagination, onRetry, onEdit, onDelete, onPageChange }) {
  if (loading) return <p className="task-feedback" role="status">Loading your tasks…</p>;
  if (error) {
    return (
      <div className="task-feedback task-feedback-error" role="alert">
        <p>{error}</p>
        <button onClick={onRetry} type="button">Try again</button>
      </div>
    );
  }
  if (tasks.length === 0) {
    return (
      <div className="task-empty">
        <div aria-hidden="true" className="empty-icon">✓</div>
        <h3>No tasks found</h3>
        <p>Add a task or adjust your search and filters.</p>
      </div>
    );
  }

  return (
    <>
      <div className="task-list">
        {tasks.map((task) => (
          <TaskCard key={task._id || task.id} task={task} onDelete={onDelete} onEdit={onEdit} />
        ))}
      </div>
      {pagination.totalPages > 1 && (
        <nav className="pagination" aria-label="Task pages">
          <button disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)} type="button">
            Previous
          </button>
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <button
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
            type="button"
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
}
