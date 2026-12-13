const BASE_URL = 'http://localhost:5000/api';

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  let body = null;
  try {
    body = await response.json();
  } catch (err) {
    body = null;
  }

  if (!response.ok || !body || body.success === false) {
    const message = body && body.message ? body.message : 'Request failed';
    throw new Error(message);
  }
  return body.data;
}

export const createSession = () => request('/sessions', { method: 'POST' });

export const endSession = (id, payload) =>
  request(`/sessions/${id}/end`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const getSessions = () => request('/sessions');

export const recordGesture = (payload) =>
  request('/gestures', { method: 'POST', body: JSON.stringify(payload) });

export const getStats = () => request('/stats');

export const getSettings = () => request('/settings');

export const updateSettings = (payload) =>
  request('/settings', { method: 'PUT', body: JSON.stringify(payload) });