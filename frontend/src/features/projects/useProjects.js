import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from '../../api/projects.js';

export const PROJECTS_KEY = ['projects'];

// Lỗi 4xx (403, 404...) thử lại cũng vô ích: chỉ retry khi mất mạng (status 0) hoặc lỗi 5xx.
export function retryServerErrors(failureCount, error) {
  const status = error?.status ?? 0;
  return failureCount < 2 && (status === 0 || status >= 500);
}

export function useProjects() {
  return useQuery({ queryKey: PROJECTS_KEY, queryFn: listProjects, retry: retryServerErrors });
}

// id từ URL là chuỗi, từ API là số: chuẩn hoá để key luôn khớp.
export const projectKey = (id) => [...PROJECTS_KEY, String(id)];

export function useProject(id) {
  return useQuery({
    queryKey: projectKey(id),
    queryFn: () => getProject(id),
    retry: retryServerErrors,
  });
}

function useProjectMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PROJECTS_KEY }),
  });
}

export function useCreateProject() {
  return useProjectMutation(createProject);
}

export function useUpdateProject() {
  return useProjectMutation(({ id, ...values }) => updateProject(id, values));
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProject,
    onSuccess: (_data, id) => {
      // Bỏ cache chi tiết trước, để trang chi tiết không refetch ra 404 trước khi chuyển trang.
      queryClient.removeQueries({ queryKey: projectKey(id), exact: true });
      return queryClient.invalidateQueries({ queryKey: PROJECTS_KEY, exact: true });
    },
  });
}

export function isOwner(project) {
  return project?.my_role === 'owner';
}
