import {
  clearTokens,
  getRefreshToken,
  setTokens,
} from '../features/authentication/utils/tokenStorage';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:3000/api/v1';

let refreshPromise = null;
let authHandlers = {
  onTokenRefreshed: null,
  onAuthFailed: null,
};

/**
 * Register callbacks so apiClient can sync refreshed or cleared tokens with AuthProvider.
 */
export function configureAuthHandlers(handlers) {
  authHandlers = {
    ...authHandlers,
    ...handlers,
  };
}

async function performTokenRefresh() {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    throw new Error('Refresh token tidak tersedia.');
  }

  const result = await apiRequest('/refresh', {
    method: 'PUT',
    body: { refresh_token: refreshToken },
    _retry: true,
  });

  const nextAccessToken = result?.data?.access_token;
  const nextRefreshToken = result?.data?.refresh_token;

  if (!nextAccessToken || !nextRefreshToken) {
    throw new Error('Respons pembaruan token tidak valid.');
  }

  const nextTokens = {
    accessToken: nextAccessToken,
    refreshToken: nextRefreshToken,
  };

  setTokens(nextTokens);
  authHandlers.onTokenRefreshed?.(nextTokens);

  return nextAccessToken;
}

function shouldAttemptRefresh(endpoint, status, isRetry) {
  if (isRetry || status !== 401) {
    return false;
  }

  return endpoint !== '/login' && endpoint !== '/refresh';
}

export async function apiRequest(
  endpoint,
  {
    method = 'GET',
    accessToken,
    body,
    headers = {},
    _retry = false,
  } = {}
) {
  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (accessToken) {
    requestHeaders.Authorization = `Bearer ${accessToken}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      'Tidak dapat terhubung ke backend. Pastikan server backend berjalan.'
    );
  }

  if (shouldAttemptRefresh(endpoint, response.status, _retry)) {
    const refreshToken = getRefreshToken();

    if (refreshToken) {
      try {
        if (!refreshPromise) {
          refreshPromise = performTokenRefresh().finally(() => {
            refreshPromise = null;
          });
        }

        const nextAccessToken = await refreshPromise;

        return apiRequest(endpoint, {
          method,
          accessToken: nextAccessToken,
          body,
          headers,
          _retry: true,
        });
      } catch {
        clearTokens();
        authHandlers.onAuthFailed?.();
      }
    } else {
      clearTokens();
      authHandlers.onAuthFailed?.();
    }
  }

  const responseText = await response.text();
  let result = null;

  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      result = { message: responseText };
    }
  }

  if (
    !response.ok ||
    result?.success === false ||
    result?.success === 'false'
  ) {
    const error = new Error(
      result?.message || `Request gagal (${response.status})`
    );

    error.status = response.status;
    error.data = result?.data;

    throw error;
  }

  return result;
}
