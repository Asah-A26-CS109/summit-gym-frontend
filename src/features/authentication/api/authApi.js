import { apiRequest } from '../../../services/apiClient';

/**
 * Authenticate administrator with email and password.
 * POST /api/v1/login
 */
export async function login({ email, password }) {
  const result = await apiRequest('/login', {
    method: 'POST',
    body: { email, password },
  });

  const accessToken = result?.data?.access_token;
  const refreshToken = result?.data?.refresh_token;

  if (!accessToken || !refreshToken) {
    throw new Error('Respons login dari server tidak valid.');
  }

  return { accessToken, refreshToken };
}

/**
 * Exchange a refresh token for a new access and refresh token pair.
 * PUT /api/v1/refresh
 */
export async function refreshAuthToken(refreshToken) {
  const result = await apiRequest('/refresh', {
    method: 'PUT',
    body: { refresh_token: refreshToken },
  });

  const accessToken = result?.data?.access_token;
  const nextRefreshToken = result?.data?.refresh_token;

  if (!accessToken || !nextRefreshToken) {
    throw new Error('Respons pembaruan token tidak valid.');
  }

  return { accessToken, refreshToken: nextRefreshToken };
}

/**
 * Revoke the current session on the backend.
 * POST /api/v1/logout
 */
export async function logout(accessToken) {
  return apiRequest('/logout', {
    method: 'POST',
    accessToken,
  });
}
