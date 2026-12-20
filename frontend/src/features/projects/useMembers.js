import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addMember, listMembers, removeMember, updateMemberRole } from '../../api/projects.js';
import { TASKS_KEY } from '../tasks/useTasks.js';
import { PROJECTS_KEY, projectKey, retryServerErrors } from './useProjects.js';

export const membersKey = (projectId) => ['members', String(projectId)];

export function useMembers(projectId) {
  return useQuery({
    queryKey: membersKey(projectId),
    queryFn: () => listMembers(projectId),
    retry: retryServerErrors,
  });
}

// Đổi thành viên có thể đổi luôn `my_role` của chính mình, nên làm mới cả dự án.
function useMemberMutation(projectId, mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: membersKey(projectId) }),
        queryClient.invalidateQueries({ queryKey: projectKey(projectId) }),
      ]),
  });
}

export function useAddMember(projectId) {
  return useMemberMutation(projectId, (values) => addMember(projectId, values));
}

export function useUpdateMemberRole(projectId) {
  return useMemberMutation(projectId, ({ userId, role }) =>
    updateMemberRole(projectId, userId, role),
  );
}

// Xoá thành viên thì backend bỏ gán task của họ: bỏ cache task để không hiện tên cũ.
export function useRemoveMember(projectId) {
  const queryClient = useQueryClient();
  return useMemberMutation(projectId, async (userId) => {
    await removeMember(projectId, userId);
    queryClient.removeQueries({ queryKey: TASKS_KEY, type: 'inactive' });
    await queryClient.invalidateQueries({ queryKey: TASKS_KEY });
  });
}

// Tự rời dự án: xoá cache dự án đó để không refetch ra 404 trước khi chuyển trang.
export function useLeaveProject(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId) => removeMember(projectId, userId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: projectKey(projectId) });
      queryClient.removeQueries({ queryKey: membersKey(projectId) });
      return queryClient.invalidateQueries({ queryKey: PROJECTS_KEY, exact: true });
    },
  });
}
