import axios from 'axios';

// Base URL follows REST resource pluralization best practice (/api/libraries)
const BASE_URL = import.meta.env.VITE_API_URL || '/api/libraries';
const TOKEN_STORAGE_KEY = 'gamevault_jwt_token';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getStoredToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

axios.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthEndpoint = url.includes('/api/auth/login') || url.includes('/api/auth/register');
    if (status === 401 && !isAuthEndpoint && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

function handleError(error) {
  const data = error.response?.data;
  const message =
    data?.message ||
    data?.error ||
    (typeof data === 'string' ? data : error.message);
  return Promise.reject(new Error(message || 'Request failed'));
}

// --- Authentication API (UC-01, UC-02, UC-03) ---

export function registerAccount(payload) {
  return axios
    .post('/api/auth/register', payload)
    .then((response) => response.data)
    .catch(handleError);
}

export function loginAccount(payload) {
  return axios
    .post('/api/auth/login', payload)
    .then((response) => response.data)
    .catch(handleError);
}

export function getCurrentUser() {
  return axios
    .get('/api/auth/me')
    .then((response) => response.data)
    .catch(handleError);
}

// --- Personal Game Library API (UC-04 to UC-10) ---

// Fetch all games in the library (US-10)
export function getLibrary() {
  return axios
    .get(BASE_URL)
    .then((response) => response.data)
    .catch(handleError);
}

// Fetch a single game by id
export function getGameById(id) {
  return axios
    .get(`${BASE_URL}/${id}`)
    .then((response) => response.data)
    .catch(handleError);
}

// Manually add a game to the library (US-09)
export function addGameToLibrary(gameData) {
  return axios
    .post(BASE_URL, gameData)
    .then((response) => response.data)
    .catch(handleError);
}

// Update game progress (status, personal 1-10 rating, or playtime) in place (US-13, US-15)
export function updateGame(id, payload) {
  return axios
    .patch(`${BASE_URL}/${id}`, payload)
    .then((response) => response.data)
    .catch(handleError);
}

// Import owned games from Steam Web API (US-09 / US-08)
export function importSteamLibrary(steamId) {
  return axios
    .post(
      `${BASE_URL}/steam/import`,
      { steamId },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )
    .then((response) => response.data)
    .catch(handleError);
}

// Delete single game by id (US-11)
export function deleteGameFromLibrary(id) {
  return axios
    .delete(`${BASE_URL}/${id}`)
    .then(() => true)
    .catch(handleError);
}

// Clear all games for the active user from database
export function clearLibrary() {
  return axios
    .delete(BASE_URL)
    .then(() => true)
    .catch(handleError);
}

// --- Admin & Announcements API (UC-12, UC-13, UC-14) ---

export function getAdminStats() {
  return axios
    .get('/api/admin/stats')
    .then((response) => response.data)
    .catch(handleError);
}

export function getAdminUsers() {
  return axios
    .get('/api/admin/users')
    .then((response) => response.data)
    .catch(handleError);
}

export function updateUserRole(userId, role) {
  return axios
    .patch(`/api/admin/users/${userId}/role`, { role })
    .then((response) => response.data)
    .catch(handleError);
}

export function publishAnnouncement(payload) {
  return axios
    .post('/api/admin/announcements', payload)
    .then((response) => response.data)
    .catch(handleError);
}

export function getRecentAnnouncements() {
  return axios
    .get('/api/announcements')
    .then((response) => response.data)
    .catch(handleError);
}
