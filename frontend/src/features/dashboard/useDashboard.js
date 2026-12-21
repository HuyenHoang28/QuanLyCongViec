import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../../api/dashboard.js';
import { listMembers, listProjects } from '../../api/projects.js';

export function useDashboard(filters) {
  return useQuery({
    queryKey: ['dashboard', filters],
    queryFn: () => getDashboard(filters),
  });
}

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: listProjects,
  });
}

export function useProjectMembers(projectId) {
  return useQuery({
    queryKey: ['projects', projectId, 'members'],
    queryFn: () => listMembers(projectId),
    enabled: Boolean(projectId),
  });
}

export function useAssigneeOptions(projectId, projects = []) {
  const projectIds = projects.map((project) => project.id);
  return useQuery({
    queryKey: ['assignee-options', projectId || 'all', projectIds],
    enabled: Boolean(projectId) || projectIds.length > 0,
    queryFn: async () => {
      if (projectId) return listMembers(projectId);
      const groups = await Promise.all(projectIds.map((id) => listMembers(id)));
      const unique = new Map();
      groups.flat().forEach((member) => {
        unique.set(member.user.id, member);
      });
      return [...unique.values()];
    },
  });
}
