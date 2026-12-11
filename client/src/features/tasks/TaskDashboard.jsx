import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth.js';
import TaskFilters from './TaskFilters.jsx';
import TaskForm from './TaskForm.jsx';
import TaskList from './TaskList.jsx';
import TaskSummary from './TaskSummary.jsx';
import { useTasks } from './useTasks.js';

export default function TaskDashboard() {
  const { user, signOut } = useAuth();
  const taskData = useTasks();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [actionError, setActionError] = useState('');
  const [seedMessage, setSeedMessage] = useState('');
  const [seeding, setSeeding] = useState(false);

  function openCreate() {
    setEditingTask(null);
    setDialogOpen(true);
  }

  function openEdit(task) {
    setEditingTask(task);
    setDialogOpen(true);
  }

  async function saveTask(values) {
    setActionError('');
    if (editingTask) await taskData.update(editingTask._id || editingTask.id, values);
    else await taskData.create(values);
  }

  async function deleteTask(id) {
    if (!window.confirm('Delete this task? This cannot be undone.')) return;
    setActionError('');
    try {
      await taskData.remove(id);
    } catch (error) {
      setActionError(error.message);
    }
  }

  async function logout() {
    setActionError('');
    try {
      await signOut();
    } catch (error) {
      setActionError(error.message);
    }
  }

  async function seedSampleTasks() {
    setSeeding(true);
    setActionError('');
    setSeedMessage('');
    try {
      const result = await taskData.seedSamples();
      setSeedMessage(result.inserted > 0
        ? `Added ${result.inserted} sample tasks; ${result.skipped} already existed.`
        : 'All sample tasks already exist; no duplicates were added.');
    } catch (error) {
      setActionError(error.message);
    } finally {
      setSeeding(false);
    }
  }

  return (
    <main className="workspace">
      <header className="topbar">
        <Link className="wordmark" to="/">Taskflow<span className="brand-period">.</span></Link>
        <div className="account-actions">
          <span className="account-name">{user.name}</span>
          <button className="signout-button" onClick={logout} type="button">Sign out</button>
        </div>
      </header>
      <div className="dashboard-content">
        <section className="dashboard-heading">
          <div>
            <p className="task-eyebrow">YOUR WORKSPACE</p>
            <h1>Good day, {user.name.split(' ')[0]}</h1>
            <p>Keep your priorities clear and your day moving forward.</p>
          </div>
          <div className="dashboard-actions">
            {import.meta.env.DEV && (
              <button
                className="secondary-button"
                disabled={seeding}
                onClick={seedSampleTasks}
                type="button"
              >
                {seeding ? 'Adding samples…' : 'Load sample tasks'}
              </button>
            )}
            <button className="primary-task-button create-task-button" onClick={openCreate} type="button">
              <span aria-hidden="true">+</span> New task
            </button>
          </div>
        </section>

        <TaskSummary summary={taskData.summary} />
        {seedMessage && <p className="task-success-message" role="status">{seedMessage}</p>}

        <section className="tasks-section">
          <div className="section-heading">
            <div>
              <h2>Your tasks</h2>
              <p>{taskData.pagination.total} {taskData.pagination.total === 1 ? 'task' : 'tasks'} in your list</p>
            </div>
          </div>
          <TaskFilters filters={taskData.filters} onChange={taskData.updateFilters} />
          {actionError && <p className="task-inline-error" role="alert">{actionError}</p>}
          <TaskList
            error={taskData.error}
            loading={taskData.loading}
            onDelete={deleteTask}
            onEdit={openEdit}
            onPageChange={(page) => taskData.updateFilters({ page })}
            onRetry={taskData.reload}
            pagination={taskData.pagination}
            tasks={taskData.tasks}
          />
        </section>
      </div>
      {dialogOpen && (
        <TaskForm
          key={editingTask?._id || editingTask?.id || 'new'}
          onClose={() => setDialogOpen(false)}
          onSave={saveTask}
          task={editingTask}
        />
      )}
    </main>
  );
}
