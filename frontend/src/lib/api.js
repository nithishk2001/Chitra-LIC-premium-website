import { API_BASE } from '../config/site.js';

export class ApiError extends Error {
  constructor(message, status, detail) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

export async function api(path, { method = 'GET', body, token, signal } = {}) {
  if (!API_BASE) throw new ApiError('API disabled', 0);
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, signal });
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  // A static host answers unknown paths with the HTML page; never treat that as a successful API reply.
  if (!isJson) throw new ApiError('No API available', res.ok ? 0 : res.status);
  const data = await res.json();
  if (!res.ok) throw new ApiError((data && data.detail && (typeof data.detail === 'string' ? data.detail : 'Request failed')) || `HTTP ${res.status}`, res.status, data);
  return data;
}
