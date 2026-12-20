import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createComment, deleteComment, listComments, updateComment } from '../../api/comments.js';
import { retryServerErrors } from '../projects/useProjects.js';

const commentsKey = (taskId) => ['comments', String(taskId)];

export function useComments(taskId) {
  return useQuery({
    queryKey: commentsKey(taskId),
    queryFn: () => listComments(taskId),
    retry: retryServerErrors,
  });
}

function useCommentMutation(taskId, mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: commentsKey(taskId) }),
  });
}

export function useCreateComment(taskId) {
  return useCommentMutation(taskId, (content) => createComment(taskId, content));
}

export function useUpdateComment(taskId) {
  return useCommentMutation(taskId, ({ id, content }) => updateComment(id, content));
}

export function useDeleteComment(taskId) {
  return useCommentMutation(taskId, deleteComment);
}
