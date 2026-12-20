import { apiFetch } from './client.js';

// Hợp đồng theo docs/api.md, mục "Công việc" và "Checklist".
// Task: { id, project_id, title, description, status: 'todo' | 'doing' | 'done',
//         priority: 'low' | 'medium' | 'high', due_date, assignee: UserBrief | null,
//         created_by, created_at, updated_at, completed_at }
// TaskDetail = Task + checklist: [{ id, content, is_done, position }]

// filters: { status?, assignee_id?, due_from?, due_to?, q? }. Bỏ qua giá trị rỗng.
export function listTasks(projectId, filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.set(key, value);
  });
  const query = params.toString();
  return apiFetch(`/api/projects/${projectId}/tasks${query ? `?${query}` : ''}`);
}

export function createTask(projectId, values) {
  return apiFetch(`/api/projects/${projectId}/tasks`, {
    method: 'POST',
    body: JSON.stringify(values),
  });
}

export function getTask(id) {
  return apiFetch(`/api/tasks/${id}`);
}

// Chỉ gửi trường cần đổi. `null` cho assignee_id / due_date để xoá.
export function updateTask(id, values) {
  return apiFetch(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(values) });
}

export function deleteTask(id) {
  return apiFetch(`/api/tasks/${id}`, { method: 'DELETE' });
}

export function addChecklistItem(taskId, content) {
  return apiFetch(`/api/tasks/${taskId}/checklist`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}

export function updateChecklistItem(itemId, values) {
  return apiFetch(`/api/checklist/${itemId}`, { method: 'PATCH', body: JSON.stringify(values) });
}

export function deleteChecklistItem(itemId) {
  return apiFetch(`/api/checklist/${itemId}`, { method: 'DELETE' });
}
