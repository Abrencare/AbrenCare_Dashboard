/**
 * Backend origin for the Django API.
 * Set VITE_API_URL to the origin, for example http://127.0.0.1:8000.
 * No path and no trailing slash.
 */
export function apiBaseUrl() {
  const value = String(import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!value) return null;
  try {
    const url = new URL(value);
    const host = url.hostname;
    const local = host === 'localhost' || host === '127.0.0.1' || isPrivateLanHost(host);
    if (url.protocol === 'https:') return url.origin;
    if (url.protocol === 'http:' && local) return url.origin;
    return null;
  } catch {
    return null;
  }
}

function isPrivateLanHost(host) {
  const parts = host.split('.').map((part) => Number(part));
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [a, b] = parts;
  if (a === 10) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  return false;
}

export function isApiConfigured() {
  return apiBaseUrl() !== null;
}
