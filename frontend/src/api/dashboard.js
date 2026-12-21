import { apiFetch } from './client.js';
import { toSearchParams } from './query.js';

export function getDashboard(filters) {
  const query = toSearchParams(filters);
  return apiFetch(query ? `/api/dashboard?${query}` : '/api/dashboard');
}
