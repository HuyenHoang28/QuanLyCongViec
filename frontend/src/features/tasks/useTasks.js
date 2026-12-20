import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addChecklistItem,
  createTask,
  deleteChecklistItem,
  deleteTask,
  getTask,
  listTasks,
  updateChecklistItem,
  updateTask,
} from '../../api/tasks.js';
import { retryServerErrors } from '../projects/useProjects.js';

export const TASKS_KEY = ['tasks'];
const listsKey = (projectId) => [...TASKS_KEY, 'list', String(projectId)];
const listKey = (projectId, filters) => [...listsKey(projectId), filters];
export const taskKey = (id) => [...TASKS_KEY, 'detail', String(id)];

export function useTasks(projectId, filters, { enabled = true } = {}) {
  return useQuery({
    queryKey: listKey(projectId, filters),
    queryFn: () => listTasks(projectId, filters),
    enabled,
    retry: retryServerErrors,
    // Đổi bộ lọc không làm bảng nháy về trạng thái loading.
    placeholderData: keepPreviousData,
  });
}

export function useTask(id) {
  return useQuery({
    queryKey: taskKey(id),
    queryFn: () => getTask(id),
    enabled: Boolean(id),
    retry: retryServerErrors,
  });
}

export function useCreateTask(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values) => createTask(projectId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listsKey(projectId) }),
  });
}

// Cập nhật lạc quan trên mọi danh sách của dự án (để kéo-thả không bị giật),
// lỗi thì trả lại như cũ.
export function useUpdateTask(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...values }) => updateTask(id, values),
    onMutate: async ({ id, ...values }) => {
      await queryClient.cancelQueries({ queryKey: listsKey(projectId) });
      const snapshot = queryClient.getQueriesData({ queryKey: listsKey(projectId) });
      // Chỉ áp trước các trường đơn giản; assignee cần object đầy đủ nên đợi server.
      const { assignee_id: _ignored, ...simple } = values;
      queryClient.setQueriesData({ queryKey: listsKey(projectId) }, (tasks) =>
        tasks?.map((task) => (task.id === id ? { ...task, ...simple } : task)),
      );
      return { snapshot };
    },
    onError: (_err, _vars, context) => {
      context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSuccess: (task) => queryClient.setQueryData(taskKey(task.id), task),
    onSettled: () => queryClient.invalidateQueries({ queryKey: listsKey(projectId) }),
  });
}

export function useDeleteTask(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTask,
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: taskKey(id) });
      return queryClient.invalidateQueries({ queryKey: listsKey(projectId) });
    },
  });
}

// Checklist nằm trong TaskDetail: mọi thay đổi đều làm mới chi tiết task.
function useChecklistMutation(taskId, mutationFn, optimistic) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onMutate: optimistic
      ? async (vars) => {
          await queryClient.cancelQueries({ queryKey: taskKey(taskId) });
          const previous = queryClient.getQueryData(taskKey(taskId));
          if (previous) {
            queryClient.setQueryData(taskKey(taskId), {
              ...previous,
              checklist: optimistic(previous.checklist, vars),
            });
          }
          return { previous };
        }
      : undefined,
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(taskKey(taskId), context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: taskKey(taskId) }),
  });
}

export function useAddChecklistItem(taskId) {
  return useChecklistMutation(taskId, (content) => addChecklistItem(taskId, content));
}

export function useUpdateChecklistItem(taskId) {
  return useChecklistMutation(
    taskId,
    ({ id, ...values }) => updateChecklistItem(id, values),
    (items, { id, ...values }) => items.map((item) => (item.id === id ? { ...item, ...values } : item)),
  );
}

export function useDeleteChecklistItem(taskId) {
  return useChecklistMutation(taskId, deleteChecklistItem, (items, id) =>
    items.filter((item) => item.id !== id),
  );
}
