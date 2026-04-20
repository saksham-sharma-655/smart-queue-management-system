import axios from "axios";

const API_BASE = "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Remove aggressive auto-logout — let each page handle errors
api.interceptors.response.use(
  (res) => res,
  (err) => {
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  login:    (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
};

// ── Counters ──────────────────────────────────────────
export const counterAPI = {
  getAll:    ()         => api.get("/counters"),
  getActive: ()         => api.get("/counters/active"),
  getById:   (id)       => api.get(`/counters/${id}`),
  create:    (data)     => api.post("/counters", data),
  update:    (id, data) => api.put(`/counters/${id}`, data),
  delete:    (id)       => api.delete(`/counters/${id}`),
};

// ── Queue ─────────────────────────────────────────────
export const queueAPI = {
  joinQueue:           (data)        => api.post("/queue/join", data),
  getMyTokens:         ()            => api.get("/queue/my-tokens"),
  getMyActive:         ()            => api.get("/queue/my-tokens/active"),
  getTokenById:        (id)          => api.get(`/queue/token/${id}`),
  getTokenByCode:      (code)        => api.get(`/queue/token/code/${code}`),
  cancelToken:         (id)          => api.delete(`/queue/token/${id}/cancel`),
  getQueueByCounter:   (cid)         => api.get(`/queue/counter/${cid}`),
  getWaitingByCounter: (cid)         => api.get(`/queue/counter/${cid}/waiting`),
  callNext:            (cid)         => api.post(`/queue/counter/${cid}/call-next`),
  updateStatus:        (id, status)  => api.put(`/queue/token/${id}/status`, { status }),
};

// ── Users ─────────────────────────────────────────────
export const userAPI = {
  getMe:      ()   => api.get("/users/me"),
  getAll:     ()   => api.get("/users"),
  getById:    (id) => api.get(`/users/${id}`),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

export default api;
