const BASE = '';   // same origin; Vite dev-server proxies to :8000

async function request(path, options = {}) {
  const res = await fetch(BASE + path, options);
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export const api = {
  health: () => request('/health'),

  createUser: (body) => request('/user', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }),

  getUser: (id) => request(`/user/${id}`),

  createInterview: (body) => request('/interview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }),

  getQuestions: (interviewId) => request(`/question?interview_id=${interviewId}`),

  validate: (body) => request('/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }),
};
