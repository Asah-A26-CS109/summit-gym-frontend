const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

/**
 * Retrieve the stored access token from localStorage.
 */
export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

/**
 * Retrieve the stored refresh token from localStorage.
 */
export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

/**
 * Persist access and refresh tokens to localStorage.
 */
export function setTokens({ accessToken, refreshToken }) {
  if (accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  }
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
}

/**
 * Remove stored authentication tokens from localStorage.
 */
export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

/**
 * Decode a JWT payload without verifying its signature.
 * Returns null if the token is missing or malformed.
 */
export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/**
 * Compute up to 2 uppercase initials from a display name.
 */
function getInitials(name) {
  const cleaned = String(name || '').trim();
  if (!cleaned) return 'AD';

  const words = cleaned.split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

/**
 * Extract displayable user info (email, name, role, initials) from a Supabase JWT.
 */
export function getUserFromToken(token) {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;

  const email = payload.email || '';
  const metadataName =
    payload.user_metadata?.full_name ||
    payload.user_metadata?.name ||
    '';
  const name = metadataName || (email ? email.split('@')[0] : 'Administrator');
  const role =
    payload.app_metadata?.role ||
    payload.user_metadata?.role ||
    'Administrator';

  return {
    id: payload.sub || null,
    email,
    name,
    role,
    initials: getInitials(name),
  };
}
