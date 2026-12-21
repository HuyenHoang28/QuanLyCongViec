// Ghép query Dashboard/Reports. Không gửi status vì API chưa hỗ trợ.
// preset và due_from/due_to không được gửi cùng lúc.

function startOfVnDay(dateValue) {
  return `${dateValue}T00:00:00+07:00`;
}

function endOfVnDay(dateValue) {
  return `${dateValue}T23:59:59.999+07:00`;
}

export function toSearchParams(filters = {}) {
  const params = new URLSearchParams();

  if (filters.projectId) params.set('project_id', String(filters.projectId));
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.assigneeId) params.set('assignee_id', String(filters.assigneeId));

  const hasRange = Boolean(filters.dueFrom || filters.dueTo);
  if (hasRange) {
    if (filters.dueFrom) params.set('due_from', startOfVnDay(filters.dueFrom));
    if (filters.dueTo) params.set('due_to', endOfVnDay(filters.dueTo));
  } else if (filters.preset) {
    params.set('preset', filters.preset);
  }

  return params.toString();
}
