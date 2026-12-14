import { useCallback, useEffect, useMemo, useState } from 'react';

import { configureAuthHandlers } from '../../../services/apiClient';
import { login as loginApi, logout as logoutApi } from '../api/authApi';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  getUserFromToken,
  setTokens,
} from '../utils/tokenStorage';
import { AuthContext } from './authContext';

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(() => getAccessToken());
  const [refreshToken, setRefreshToken] = useState(() => getRefreshToken());

  const user = useMemo(
    () => (accessToken ? getUserFromToken(accessToken) : null),
    [accessToken]
  );

  const clearSession = useCallback(() => {
    clearTokens();
    setAccessToken(null);
    setRefreshToken(null);
  }, []);

  const applyTokens = useCallback((tokens) => {
    setTokens(tokens);
    setAccessToken(tokens.accessToken);
    setRefreshToken(tokens.refreshToken);
  }, []);

  useEffect(() => {
    configureAuthHandlers({
      onTokenRefreshed: applyTokens,
      onAuthFailed: clearSession,
    });
  }, [applyTokens, clearSession]);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (
        event.key === 'access_token' ||
        event.key === 'refresh_token' ||
        event.key === null
      ) {
        setAccessToken(getAccessToken());
        setRefreshToken(getRefreshToken());
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const tokens = await loginApi({ email, password });
      applyTokens(tokens);
      return tokens;
    },
    [applyTokens]
  );

  const logout = useCallback(async () => {
    const currentToken = accessToken || getAccessToken();

    try {
      if (currentToken) {
        await logoutApi(currentToken);
      }
    } catch {
      // Tetap lanjutkan pembersihan sesi lokal meski token sudah kadaluwarsa di server.
    } finally {
      clearSession();
    }
  }, [accessToken, clearSession]);

  const value = useMemo(
    () => ({
      accessToken,
      refreshToken,
      user,
      isAuthenticated: Boolean(accessToken),
      login,
      logout,
    }),
    [accessToken, refreshToken, user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
