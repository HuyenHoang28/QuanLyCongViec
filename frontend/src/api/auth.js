import { apiFetch } from './client.js';

// Hợp đồng theo docs/api.md. Body/response chưa được chốt ở đó, đang giả định:
//   register: { email, display_name, password } -> user
//   login:    { email, password } -> { access_token, token_type }
//   me:       -> { id, email, display_name }
// Huyền chốt khác thì chỉ sửa file này.

export function register({ email, displayName, password }) {
  return apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, display_name: displayName, password }),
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
