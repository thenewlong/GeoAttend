const RAW_API_BASE = import.meta.env.VITE_API_URL || '/api';
const API_BASE = RAW_API_BASE.replace(/\/+$/, '');

export function getToken() {
  return (
    localStorage.getItem('ga_token') ||
    sessionStorage.getItem('ga_token_temp') ||
    localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    localStorage.getItem('accessToken') ||
    null
  );
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('ga_token', token);
    sessionStorage.removeItem('ga_token_temp');
  } else {
    localStorage.removeItem('ga_token');
    sessionStorage.removeItem('ga_token_temp');
  }
}

function buildRequestUrl(path) {
  const cleanPath = String(path || '').trim();
  const normalizedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;

  if (API_BASE.endsWith('/api') && normalizedPath === '/api') {
    return API_BASE;
  }
  if (API_BASE.endsWith('/api') && normalizedPath.startsWith('/api/')) {
    return `${API_BASE}${normalizedPath.slice(4)}`;
  }

  return `${API_BASE}${normalizedPath}`;
}

export async function apiRequest(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  const hasBody = body !== undefined && body !== null;

  if (hasBody) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const url = buildRequestUrl(path);
  const serializedBody = hasBody
    ? typeof body === 'string'
      ? body
      : JSON.stringify(body)
    : undefined;

  const res = await fetch(url, {
    method,
    headers,
    body: serializedBody,
    credentials: 'include',
  });

  const contentType = res.headers.get('content-type') || '';
  const rawText = await res.text();

  let data = {};
  if (rawText) {
    const looksLikeJson =
      contentType.includes('application/json') ||
      contentType.includes('+json') ||
      rawText.trim().startsWith('{') ||
      rawText.trim().startsWith('[');

    if (looksLikeJson) {
      try {
        data = JSON.parse(rawText);
      } catch {
        const err = new Error(
          `Invalid JSON response from ${url} (HTTP ${res.status}): ${rawText.slice(0, 140)}`
        );
        err.status = res.status;
        throw err;
      }
    } else {
      const snippet = rawText.replace(/\s+/g, ' ').trim().slice(0, 140);
      const err = new Error(
        `Expected JSON from ${url} (HTTP ${res.status}), but received HTML/text: ${snippet}`
      );
      err.status = res.status;
      throw err;
    }
  }

  if (!res.ok) {
    const err = new Error(
      data.error || data.message || `Request failed (${res.status}) at ${url}`
    );
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}