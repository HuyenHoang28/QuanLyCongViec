import TempModal, { TempButton } from './TempModal.jsx';
import { useDeleteProject } from './useProjects.js';

export default function DeleteProjectModal({ project, onClose, onDeleted }) {
  const deleteMutation = useDeleteProject();

  function handleDelete() {
    deleteMutation.mutate(project.id, {
      onSuccess: () => {
        onClose();
        onDeleted?.();
      },
    });
  }

  return (
    <TempModal open={Boolean(project)} title="Xoá dự án" onClose={onClose}>
      <p className="text-sm">
        Xoá dự án <strong className="break-words">{project?.name}</strong>? Toàn bộ công việc,
        checklist và bình luận trong dự án sẽ bị xoá vĩnh viễn.
      </p>
      {deleteMutation.isError && (
        <p role="alert" className="mt-3 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {deleteMutation.error.message}
        </p>
      )}
      <div className="mt-5 flex justify-end gap-2">
        <TempButton variant="secondary" onClick={onClose}>
          Huỷ
        </TempButton>
        <TempButton variant="danger" onClick={handleDelete} disabled={deleteMutation.isPending}>
          {deleteMutation.isPending ? 'Đang xoá...' : 'Xoá'}
        </TempButton>
      </div>
    </TempModal>
  );
}
