import { apiFetch } from './client.js';

// Hợp đồng theo docs/api.md, mục "Bình luận".
// Comment: { id, task_id, content, author: UserBrief, created_at, updated_at }

export function listComments(taskId) {
  return apiFetch(`/api/tasks/${taskId}/comments`);
}

export function createComment(taskId, content) {
  return apiFetch(`/api/tasks/${taskId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}

export function updateComment(id, content) {
  return apiFetch(`/api/comments/${id}`, { method: 'PATCH', body: JSON.stringify({ content }) });
}

export function deleteComment(id) {
  return apiFetch(`/api/comments/${id}`, { method: 'DELETE' });
}
