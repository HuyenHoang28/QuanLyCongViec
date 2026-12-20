import { apiFetch } from './client.js';

// Hợp đồng theo docs/api.md, mục "Dự án và thành viên".
// Project: { id, name, description, created_at, my_role: 'owner' | 'member' }

export function listProjects() {
  return apiFetch('/api/projects');
}

export function getProject(id) {
  return apiFetch(`/api/projects/${id}`);
}

export function createProject({ name, description }) {
  return apiFetch('/api/projects', {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  });
}

export function updateProject(id, { name, description }) {
  return apiFetch(`/api/projects/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ name, description }),
  });
}

export function deleteProject(id) {
  return apiFetch(`/api/projects/${id}`, { method: 'DELETE' });
}

// Member: { user: UserBrief, role: 'owner' | 'member', joined_at }

export function listMembers(projectId) {
  return apiFetch(`/api/projects/${projectId}/members`);
}

export function addMember(projectId, { email, role }) {
  return apiFetch(`/api/projects/${projectId}/members`, {
    method: 'POST',
    body: JSON.stringify({ email, role }),
  });
}

export function updateMemberRole(projectId, userId, role) {
  return apiFetch(`/api/projects/${projectId}/members/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}

export function removeMember(projectId, userId) {
  return apiFetch(`/api/projects/${projectId}/members/${userId}`, { method: 'DELETE' });
}
