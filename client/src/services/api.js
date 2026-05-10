const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  // Calls
  getCalls: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/calls${qs ? '?' + qs : ''}`);
  },
  logCall: (data) => request('/calls', { method: 'POST', body: JSON.stringify(data) }),
  simulateCall: (type) => request('/calls/simulate', { method: 'POST', body: JSON.stringify({ type }) }),
  getStats: () => request('/calls/stats'),

  // Classification
  classify: (messages, sensitivity) =>
    request('/classify', { method: 'POST', body: JSON.stringify({ messages, sensitivity }) }),
  getAIResponse: (messages, sensitivity) =>
    request('/classify/respond', { method: 'POST', body: JSON.stringify({ messages, sensitivity }) }),

  // Contacts
  getContacts: () => request('/contacts'),
  addTrusted: (data) => request('/contacts/trusted', { method: 'POST', body: JSON.stringify(data) }),
  addBlocked: (data) => request('/contacts/blocked', { method: 'POST', body: JSON.stringify(data) }),
  deleteContact: (type, id) => request(`/contacts/${type}/${id}`, { method: 'DELETE' }),
};
