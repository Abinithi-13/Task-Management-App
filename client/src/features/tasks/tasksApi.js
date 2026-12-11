import { request } from '../../api/http.js';

function queryString(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) search.set(key, value);
  });
  return search.toString();
}

export function listTasks(params) {
  const query = queryString(params);
  return request(`/api/v1/tasks${query ? `?${query}` : ''}`);
}

export function createTask(values) {
  return request('/api/v1/tasks', { method: 'POST', body: JSON.stringify(values) });
}

export function seedSampleTasks() {
  return request('/api/v1/tasks/seed-samples', { method: 'POST' });
}

export function updateTask(id, values) {
  return request(`/api/v1/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(values),
  });
}

export function deleteTask(id) {
  return request(`/api/v1/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function getSummary() {
  return request('/api/v1/dashboard/summary');
}
