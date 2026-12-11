import { request } from '../../api/http.js';

export const register = (values) => request('/api/v1/auth/register', {
  method: 'POST',
  body: JSON.stringify(values),
});
export const login = (values) => request('/api/v1/auth/login', {
  method: 'POST',
  body: JSON.stringify(values),
});
export const logout = () => request('/api/v1/auth/logout', { method: 'POST' });
export const getCurrentUser = () => request('/api/v1/auth/me');
