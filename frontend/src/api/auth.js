import { apiFetch } from './client.js';

// Hợp đồng theo docs/api.md:
//   register: { email, full_name, password } -> { access_token, token_type, user }
//   login:    { email, password }            -> { access_token, token_type, user }
//   me:       -> UserBrief { id, full_name, email }

export function register({ fullName, email, password }) {
  return apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, full_name: fullName, password }),
  });
}

export function login({ email, password }) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function getMe() {
  return apiFetch('/api/auth/me');
}
