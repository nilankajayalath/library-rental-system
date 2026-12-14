const API_BASE = import.meta.env.VITE_API_URL || '';

export function getToken() {
  return localStorage.getItem('library_auth_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('library_auth_token', token);
  } else {
    localStorage.removeItem('library_auth_token');
  }
}

export function getCoverSrc(coverUrl) {
  if (!coverUrl) return '';
  if (coverUrl.startsWith('http')) return coverUrl;
  return `${API_BASE}${coverUrl}`;
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}
