import { useState, useEffect, useCallback } from 'react';
import {
  getLibrary,
  addGameToLibrary,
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
export function useLibrary() {
  const [games, setGames] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  const loadLibrary = useCallback((showRefreshingState = false) => {
    if (showRefreshingState) {
      setIsRefreshing(true);
    }
    setError(null);

    return getLibrary()
      .then((data) => {
        setGames(data || []);
        setIsConnected(true);
      })
      .catch((err) => {
        console.error('Error fetching library:', err);
        setIsConnected(false);
        setError(err.message || BACKEND_UNREACHABLE_MSG);
      })
      .finally(() => {
        setIsLoading(false);
        if (showRefreshingState) {
          setTimeout(() => setIsRefreshing(false), 300);
        }
      });
  }, []);

  useEffect(() => {
    let ignore = false;

    getLibrary()
      .then((data) => {
        if (!ignore) {
          setGames(data || []);
          setIsConnected(true);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error('Error fetching library:', err);
          setIsConnected(false);
          setError(err.message || BACKEND_UNREACHABLE_MSG);
        }
      })
      .finally(() => {
        if (!ignore) {
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const addGame = useCallback(
    (gameData) =>
      addGameToLibrary(gameData).then((created) => {
        setGames((prev) => [created, ...prev]);
        setIsConnected(true);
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
          setGames((prev) => prev.filter((g) => g.id !== id));
          showToast('Game removed from library', 'info');
          return true;
        })
        .catch((err) => {
          showToast(err.message || 'Failed to remove game', 'error');
          return false;
        }),
    [showToast]
  );

  const clearGames = useCallback(
    () =>
      clearLibrary()
        .then(() => {
          setGames([]);
          showToast('All games cleared from database!', 'success');
          return true;
        })
        .catch((err) => {
          showToast(err.message || 'Failed to clear database', 'error');
          return false;
        }),
    [showToast]
  );

  return {
    games,
    isLoading,
    isRefreshing,
    error,
    isConnected,
    toast,
    showToast,
    clearToast,
    loadLibrary,
    addGame,
    importSteam,
    deleteGame,
    clearGames,
  };
}
