const BASE_URL = 'http://localhost:8000/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Session expirable / token invalide -> déconnecter
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
    throw new Error('Session expirée');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Erreur serveur : ${response.status}`);
  }

  // Si pas de contenu (ex: 204 No Content), renvoyer null
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  get: (path, options) => request(path, { method: 'GET', ...options }),
  post: (path, data, options) => request(path, { method: 'POST', body: JSON.stringify(data), ...options }),
  put: (path, data, options) => request(path, { method: 'PUT', body: JSON.stringify(data), ...options }),
  patch: (path, data, options) => request(path, { method: 'PATCH', body: JSON.stringify(data), ...options }),
  delete: (path, options) => request(path, { method: 'DELETE', ...options }),
};
