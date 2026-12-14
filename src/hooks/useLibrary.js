import { useState, useEffect, useCallback } from 'react';
import {
  getLibrary,
  addGameToLibrary,
  updateGame,
  importSteamLibrary,
  deleteGameFromLibrary,
  clearLibrary,
} from '../services/api';

const BACKEND_UNREACHABLE_MSG =
  'Unable to connect to GameVault backend. Ensure the Spring Boot server is running on port 8080.';

/**
 * Custom React hook managing GameVault library state, Promise-based API
 * interactions, and user notifications.
 */
export function useLibrary(userId) {
  const [libraryState, setLibraryState] = useState({
    loadedUserId: null,
    games: [],
    error: null,
    isConnected: false,
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  const loadLibrary = useCallback(
    (showRefreshingState = false) => {
      if (!userId) {
        return Promise.resolve();
      }
      if (showRefreshingState) {
        setIsRefreshing(true);
      }

      return getLibrary()
        .then((data) => {
          setLibraryState({
            loadedUserId: userId,
            games: data || [],
            error: null,
            isConnected: true,
          });
        })
        .catch((err) => {
          console.error('Error fetching library:', err);
          setLibraryState((prev) => ({
            ...prev,
            loadedUserId: userId,
            isConnected: false,
            error: err.message || BACKEND_UNREACHABLE_MSG,
          }));
        })
        .finally(() => {
          if (showRefreshingState) {
            setTimeout(() => setIsRefreshing(false), 300);
          }
        });
    },
    [userId]
  );

  useEffect(() => {
    if (!userId) {
      return undefined;
    }

    let ignore = false;

    getLibrary()
      .then((data) => {
        if (!ignore) {
          setLibraryState({
            loadedUserId: userId,
            games: data || [],
            error: null,
            isConnected: true,
          });
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error('Error fetching library:', err);
          setLibraryState({
            loadedUserId: userId,
            games: [],
            error: err.message || BACKEND_UNREACHABLE_MSG,
            isConnected: false,
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [userId]);

  const addGame = useCallback(
    (gameData) =>
      addGameToLibrary(gameData).then((created) => {
        setLibraryState((prev) => ({
          ...prev,
          games: [created, ...prev.games],
          isConnected: true,
        }));
        showToast(`Added "${created.title}" to your library!`, 'success');
        return created;
      }),
    [showToast]
  );

  const importSteam = useCallback(
    (steamId) =>
      importSteamLibrary(steamId).then((imported) =>
        loadLibrary(false).then(() => {
          const count = Array.isArray(imported) ? imported.length : 0;
          showToast(
            `Synced ${count} game${count === 1 ? '' : 's'} from Steam!`,
            'success'
          );
          return imported;
        })
      ),
    [loadLibrary, showToast]
  );

  const deleteGame = useCallback(
    (id) =>
      deleteGameFromLibrary(id)
        .then(() => {
          setLibraryState((prev) => ({
            ...prev,
            games: prev.games.filter((g) => g.id !== id),
          }));
          showToast('Game removed from library', 'info');
          return true;
        })
        .catch((err) => {
          showToast(err.message || 'Failed to remove game', 'error');
          return false;
        }),
    [showToast]
  );

  const updateGameProgress = useCallback(
    (id, payload) =>
      updateGame(id, payload)
        .then((updated) => {
          setLibraryState((prev) => ({
            ...prev,
            games: prev.games.map((g) => (g.id === id ? updated : g)),
          }));
          showToast(`Updated "${updated.title}"`, 'success');
          return updated;
        })
        .catch((err) => {
          showToast(err.message || 'Failed to update game', 'error');
          return Promise.reject(err);
        }),
    [showToast]
  );

  const clearGames = useCallback(
    () =>
      clearLibrary()
        .then(() => {
          setLibraryState((prev) => ({ ...prev, games: [] }));
          showToast('All games cleared from database!', 'success');
          return true;
        })
        .catch((err) => {
          showToast(err.message || 'Failed to clear database', 'error');
          return false;
        }),
    [showToast]
  );

  const hasUser = Boolean(userId);
  const isLoading = hasUser && libraryState.loadedUserId !== userId;

  return {
    games: hasUser && libraryState.loadedUserId === userId ? libraryState.games : [],
    isLoading,
    isRefreshing,
    error: hasUser ? libraryState.error : null,
    isConnected: hasUser ? libraryState.isConnected : false,
    toast,
    showToast,
    clearToast,
    loadLibrary,
    addGame,
    updateGameProgress,
    importSteam,
    deleteGame,
    clearGames,
  };
}
