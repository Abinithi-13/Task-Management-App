import { useState } from 'react';

const EMPTY_TASK = {
  title: '',
  description: '',
  priority: 'Medium',
  status: 'Pending',
  dueDate: '',
};

function initialValues(task) {
  if (!task) return EMPTY_TASK;
  return {
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
  };
}

export default function TaskForm({ task, onSave, onClose }) {
  const [form, setForm] = useState(() => initialValues(task));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave({
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        dueDate: form.dueDate || null,
      });
      onClose();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section aria-labelledby="task-form-title" aria-modal="true" className="task-dialog" role="dialog">
        <header className="dialog-header">
          <div>
            <p className="task-eyebrow">{task ? 'UPDATE YOUR WORK' : 'MAKE A PLAN'}</p>
            <h2 id="task-form-title">{task ? 'Edit task' : 'Create a task'}</h2>
          </div>
          <button aria-label="Close dialog" className="close-dialog" onClick={onClose} type="button">×</button>
        </header>
        <form className="task-form" onSubmit={submit}>
          <label>Title
            <input autoFocus maxLength={120} name="title" onChange={update} required value={form.title} />
          </label>
          <label>Description
            <textarea maxLength={2000} name="description" onChange={update} rows={4} value={form.description} />
          </label>
          <div className="form-row">
            <label>Priority
              <select name="priority" onChange={update} value={form.priority}>
                <option>Low</option><option>Medium</option><option>High</option>
              </select>
            </label>
            <label>Status
              <select name="status" onChange={update} value={form.status}>
                <option>Pending</option><option>In Progress</option><option>Completed</option>
              </select>
            </label>
          </div>
          <label>Due date
            <input name="dueDate" onChange={update} type="date" value={form.dueDate} />
          </label>
          {error && <p className="task-inline-error" role="alert">{error}</p>}
          <footer className="dialog-actions">
            <button className="secondary-button" onClick={onClose} type="button">Cancel</button>
            <button className="primary-task-button" disabled={saving} type="submit">
              {saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
