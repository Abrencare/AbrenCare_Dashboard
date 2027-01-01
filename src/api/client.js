import { apiBaseUrl } from './config.js';
import { ApiError, messageFromBody } from './errors.js';
import { clearSession, readAccessToken, readRefreshToken, saveSession } from './session.js';

async function refreshAccessToken() {
  const base = apiBaseUrl();
  const refresh = readRefreshToken();
  if (!base || !refresh) return false;
  try {
    const response = await fetch(`${base}/api/auth/token/refresh/`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (!response.ok) return false;
    const body = await response.json().catch(() => null);
    if (!body?.access) return false;
    saveSession({ access: body.access, refresh: body.refresh || refresh });
    return true;
  } catch {
    return false;
  }
}

export async function apiRequest(path, options = {}) {
  const base = apiBaseUrl();
  if (!base) throw new ApiError(0, 'API is not configured.');
  if (!path.startsWith('/api/') && !path.startsWith('/auth/')) {
    throw new ApiError(0, 'Invalid API path.');
  }

  const method = options.method || 'GET';
  const auth = options.auth !== false;
  const headers = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  if (auth) {
    const access = readAccessToken();
    if (!access) throw new ApiError(401, 'Sign in again to continue.');
    headers.Authorization = `Bearer ${access}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  let response;
  try {
    response = await fetch(`${base}${path}`, {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      credentials: 'omit',
      cache: 'no-store',
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(0, 'The care service could not be reached.');
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 401 && auth && options.retry !== false) {
    const refreshed = await refreshAccessToken();
    if (refreshed) return apiRequest(path, { ...options, retry: false });
    clearSession();
    throw new ApiError(401, 'Sign in again to continue.');
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('json') ? await response.json().catch(() => null) : null;
  if (!response.ok) {
    const parsed = messageFromBody(payload);
    if (response.status === 401) clearSession();
    throw new ApiError(response.status, parsed.message, null, parsed.fields);
  }
  return payload;
}
