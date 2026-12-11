import { useCallback, useEffect, useState } from 'react';
import * as tasksApi from './tasksApi.js';

const INITIAL_FILTERS = {
  q: '',
  status: '',
  priority: '',
  sortBy: 'createdAt',
  order: 'desc',
  page: 1,
  limit: 20,
};

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const [listResult, summaryResult] = await Promise.all([
          tasksApi.listTasks(filters),
          tasksApi.getSummary(),
        ]);
        if (!active) return;
        setTasks(listResult.tasks);
        setPagination(listResult.pagination);
        setSummary(summaryResult.summary);
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }, filters.q ? 250 : 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [filters, refresh]);

  const updateFilters = useCallback((updates) => {
    setFilters((current) => ({ ...current, ...updates, page: updates.page ?? 1 }));
  }, []);

  const reload = useCallback(() => setRefresh((value) => value + 1), []);

  const create = useCallback(async (values) => {
    await tasksApi.createTask(values);
    reload();
  }, [reload]);

  const seedSamples = useCallback(async () => {
    const result = await tasksApi.seedSampleTasks();
    reload();
    return result;
  }, [reload]);

  const update = useCallback(async (id, values) => {
    await tasksApi.updateTask(id, values);
    reload();
  }, [reload]);

  const remove = useCallback(async (id) => {
    await tasksApi.deleteTask(id);
    reload();
  }, [reload]);

  return {
    tasks,
    summary,
    pagination,
    filters,
    loading,
    error,
    updateFilters,
    reload,
    create,
    seedSamples,
    update,
    remove,
  };
}
