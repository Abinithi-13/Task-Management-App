export default function TaskFilters({ filters, onChange }) {
  return (
    <section className="task-filters" aria-label="Search and filter tasks">
      <label className="search-field">
        <span className="sr-only">Search tasks</span>
        <span aria-hidden="true">⌕</span>
        <input
          maxLength={100}
          onChange={(event) => onChange({ q: event.target.value })}
          placeholder="Search your tasks"
          type="search"
          value={filters.q}
        />
      </label>
      <label>
        <span className="sr-only">Filter by status</span>
        <select onChange={(event) => onChange({ status: event.target.value })} value={filters.status}>
          <option value="">All statuses</option>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Filter by priority</span>
        <select onChange={(event) => onChange({ priority: event.target.value })} value={filters.priority}>
          <option value="">All priorities</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Sort tasks by</span>
        <select onChange={(event) => onChange({ sortBy: event.target.value })} value={filters.sortBy}>
          <option value="createdAt">Newest first</option>
          <option value="dueDate">Due date</option>
          <option value="title">Title</option>
          <option value="priority">Priority</option>
          <option value="status">Status</option>
        </select>
      </label>
      <button
        aria-label={`Sort ${filters.order === 'asc' ? 'ascending' : 'descending'}`}
        className="sort-direction"
        onClick={() => onChange({ order: filters.order === 'asc' ? 'desc' : 'asc' })}
        type="button"
      >
        {filters.order === 'asc' ? '↑' : '↓'}
      </button>
    </section>
  );
}
