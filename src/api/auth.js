import { apiRequest } from './client.js';
import { clearSession, saveSession } from './session.js';

function tokensFrom(body) {
  if (!body || typeof body !== 'object') return null;
  const nested = body.tokens && typeof body.tokens === 'object' ? body.tokens : null;
  const access = body.access || nested?.access || body.access_token || '';
  const refresh = body.refresh || nested?.refresh || body.refresh_token || null;
  if (!access) return null;
  return { access, refresh };
}

export async function loginRemote(email, password) {
  const body = await apiRequest('/api/auth/login/', {
    method: 'POST',
    auth: false,
    body: { email, password },
  });
  const tokens = tokensFrom(body);
  if (!tokens) throw new Error('The login response did not include a session.');
  saveSession(tokens);
  return body;
}

export async function fetchAuthProfile() {
  return apiRequest('/api/auth/profile/');
}

export async function logoutRemote() {
  try {
    await apiRequest('/api/auth/logout/', { method: 'POST' });
  } finally {
    clearSession();
  }
}
