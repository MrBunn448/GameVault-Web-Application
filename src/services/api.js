import axios from 'axios';

// Base URL follows REST resource pluralization best practice (/api/libraries)
const BASE_URL = import.meta.env.VITE_API_URL || '/api/libraries';

function handleError(error) {
  const data = error.response?.data;
  const message =
    data?.message ||
    data?.error ||
    (typeof data === 'string' ? data : error.message);
  return Promise.reject(new Error(message || 'Request failed'));
}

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

// Clear all games from database (Temporary utility / full reset)
export function clearLibrary() {
  return axios
    .delete(BASE_URL)
    .then(() => true)
    .catch(handleError);
}
