import { useState, useEffect, useCallback } from 'react';
import {
  getCurrentUser,
  getStoredToken,
  loginAccount,
  registerAccount,
  setStoredToken,
  setUnauthorizedHandler,
} from '../services/api';

export function useAuth() {
  const [token, setToken] = useState(() => getStoredToken());
  const [authState, setAuthState] = useState({
    checkedToken: null,
    user: null,
  });

  const persistSession = useCallback((nextToken, nextUser) => {
    setStoredToken(nextToken);
    setToken(nextToken);
    setAuthState({
      checkedToken: nextToken,
      user: nextUser,
    });
  }, []);

  const logout = useCallback(() => {
    persistSession(null, null);
  }, [persistSession]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      persistSession(null, null);
    });
    return () => setUnauthorizedHandler(null);
  }, [persistSession]);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    let ignore = false;

    getCurrentUser()
      .then((profile) => {
        if (!ignore) {
          setAuthState({ checkedToken: token, user: profile });
        }
      })
      .catch(() => {
        if (!ignore) {
          persistSession(null, null);
        }
      });

    return () => {
      ignore = true;
    };
  }, [token, persistSession]);

  const login = useCallback(
    (credentials) =>
      loginAccount(credentials).then((authResponse) => {
        persistSession(authResponse.token, authResponse.user);
        return authResponse;
      }),
    [persistSession]
  );

  const register = useCallback(
    (payload) =>
      registerAccount(payload).then((authResponse) => {
        persistSession(authResponse.token, authResponse.user);
        return authResponse;
      }),
    [persistSession]
  );

  const isCheckingAuth = Boolean(token) && authState.checkedToken !== token;
  const user = token && authState.checkedToken === token ? authState.user : null;

  return {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'ADMIN',
    isCheckingAuth,
    login,
    register,
    logout,
  };
}
