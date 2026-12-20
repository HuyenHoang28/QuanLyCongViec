import { useState } from 'react';
import { Avatar, Badge, Button, ErrorState, Modal, Select, Spinner, useToast } from '../../components/ui';
import { useCurrentUser } from '../auth/useAuth.js';
import CommentSection from '../comments/CommentSection.jsx';
import ChecklistSection from './ChecklistSection.jsx';
import TaskFormModal from './TaskFormModal.jsx';
import {
  formatDate,
  formatDateTime,
  isOverdue,
  priorityOf,
  STATUSES,
} from './taskMeta.js';
import { useDeleteTask, useTask, useUpdateTask } from './useTasks.js';

function Field({ label, children }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm">{children}</dd>
    </div>
  );
}

// Hiện chi tiết một task. Sửa thì đổi sang TaskFormModal (không chồng hai modal).
export default function TaskDetailModal({ taskId, project, onClose }) {
  const { data: me } = useCurrentUser();
  const { data: task, isPending, isError, error, refetch } = useTask(taskId);
  const updateMutation = useUpdateTask(project.id);
  const deleteMutation = useDeleteTask(project.id);
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isProjectOwner = project.my_role === 'owner';
  const canDelete = task && (isProjectOwner || task.created_by === me?.id);

  if (editing && task) {
    return (
      <TaskFormModal projectId={project.id} task={task} open onClose={() => setEditing(false)} />
    );
  }

  function changeStatus(event) {
    updateMutation.mutate(
      { id: task.id, status: event.target.value },
      { onError: (err) => showToast(err.message, { variant: 'danger' }) },
    );
  }

  function handleDelete() {
    deleteMutation.mutate(task.id, {
      onSuccess: () => {
        showToast('Đã xoá công việc', { variant: 'success' });
        onClose();
      },
      onError: (err) => showToast(err.message, { variant: 'danger' }),
    });
  }

  let body;
  if (isPending) {
    body = <Spinner centered label="Đang tải công việc..." />;
  } else if (isError) {
    body = (
      <ErrorState
        message={error.message}
        onRetry={error.status === 404 ? undefined : () => refetch()}
      />
    );
  } else {
    const priority = priorityOf(task.priority);
    const overdue = isOverdue(task);
    body = (
      <div className="space-y-6">
        <div>
          <h2 className="break-words text-xl font-bold">{task.title}</h2>
          <p className="mt-1 text-xs text-muted">Tạo lúc {formatDateTime(task.created_at)}</p>
        </div>

        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label="Trạng thái">
            <Select
              id="detailStatus"
              aria-label="Đổi trạng thái"
              options={STATUSES}
              value={task.status}
              onChange={changeStatus}
              disabled={updateMutation.isPending}
              className="py-1 text-sm"
            />
          </Field>
          <Field label="Độ ưu tiên">
            <Badge variant={priority.badge}>{priority.label}</Badge>
          </Field>
          <Field label="Hạn">
            {task.due_date ? (
              <span className={overdue ? 'font-semibold text-danger' : ''}>
                {formatDate(task.due_date)}
                {overdue && ' (quá hạn)'}
              </span>
            ) : (
              <span className="text-muted">Không có</span>
            )}
          </Field>
          <Field label="Người thực hiện">
            {task.assignee ? (
              <span className="flex items-center gap-1.5">
                <Avatar name={task.assignee.full_name} size="xs" />
                <span className="truncate">{task.assignee.full_name}</span>
              </span>
            ) : (
              <span className="text-muted">Chưa giao</span>
            )}
          </Field>
        </dl>

        <section>
          <h3 className="mb-1 font-semibold">Mô tả</h3>
          <p className="whitespace-pre-line break-words text-sm">
            {task.description || <span className="text-muted">Chưa có mô tả</span>}
          </p>
        </section>

        <ChecklistSection task={task} />
        <hr className="border-border" />
        <CommentSection taskId={task.id} isProjectOwner={isProjectOwner} />
      </div>
    );
  }

  const footer =
    task &&
    (confirmDelete ? (
      <>
        <span className="mr-auto text-sm text-danger">Xoá vĩnh viễn công việc này?</span>
        <Button variant="secondary" size="sm" onClick={() => setConfirmDelete(false)}>
          Huỷ
        </Button>
        <Button variant="danger" size="sm" onClick={handleDelete} loading={deleteMutation.isPending}>
          Xoá
        </Button>
      </>
    ) : (
      <>
        {canDelete && (
          <Button variant="ghost" size="sm" className="mr-auto text-danger" onClick={() => setConfirmDelete(true)}>
            Xoá
          </Button>
        )}
        <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
          Sửa
        </Button>
      </>
    ));

  return (
    <Modal open onClose={onClose} title="Chi tiết công việc" size="lg" footer={footer}>
      {body}
    </Modal>
  );
}
