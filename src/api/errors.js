export class ApiError extends Error {
  constructor(status, message, retryAfter = null, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryAfter = retryAfter;
    this.fields = fields;
  }
}

export function messageFromBody(body) {
  const fields = {};
  let message = 'The request could not be completed.';
  if (body && typeof body === 'object') {
    if (typeof body.detail === 'string') message = body.detail.slice(0, 180);
    for (const [key, value] of Object.entries(body)) {
      if (key === 'detail' || key === 'access' || key === 'refresh') continue;
      const text = Array.isArray(value) ? value.find((item) => typeof item === 'string') : typeof value === 'string' ? value : null;
      if (typeof text === 'string' && text.trim()) fields[key] = text.trim().slice(0, 180);
    }
    const first = Object.values(fields)[0];
    if (first && message === 'The request could not be completed.') message = first;
  }
  return { message, fields };
}
