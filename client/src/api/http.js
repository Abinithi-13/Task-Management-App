const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Unable to reach the server. Check your connection and try again.');
  }

  const payload = (response.headers.get('content-type') || '').includes('application/json')
    ? await response.json()
    : null;
  if (!response.ok) {
    const error = new Error(payload?.error || 'The request could not be completed.');
    error.status = response.status;
    error.details = payload?.details;
    throw error;
  }
  return payload;
}
