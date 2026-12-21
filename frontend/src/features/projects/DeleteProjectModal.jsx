import { Button, Modal } from '../../components/ui';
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
    <Modal
      open={Boolean(project)}
      title="Xoá dự án"
      size="sm"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Huỷ
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleDelete}
            loading={deleteMutation.isPending}
            loadingText="Đang xoá..."
          >
            Xoá
          </Button>
        </>
      }
    >
      <p className="text-sm text-ink">
        Xoá dự án <strong className="break-words">{project?.name}</strong>? Toàn bộ công việc,
        checklist và bình luận trong dự án sẽ bị xoá vĩnh viễn.
      </p>
      {deleteMutation.isError && (
        <p role="alert" className="mt-3 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {deleteMutation.error.message}
        </p>
      )}
    </Modal>
  );
}
