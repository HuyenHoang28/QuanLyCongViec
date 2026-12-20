import { useState } from 'react';
import { Button, Input, Modal, Select, Textarea, useToast } from '../../components/ui';
import { useMembers } from '../projects/useMembers.js';
import { fromDateInput, PRIORITIES, STATUSES, toDateInput } from './taskMeta.js';
import { useCreateTask, useUpdateTask } from './useTasks.js';

// Tạo task (task = null, có thể truyền defaultStatus, defaultDue 'YYYY-MM-DD') hoặc sửa task có sẵn.
// Cha nên đổi `key` mỗi lần mở để form reset.
export default function TaskFormModal({
  projectId,
  open,
  task,
  defaultStatus = 'todo',
  defaultDue = '',
  onClose,
}) {
  const isEdit = Boolean(task);
  const { data: members } = useMembers(projectId);
  const createMutation = useCreateTask(projectId);
  const updateMutation = useUpdateTask(projectId);
  const mutation = isEdit ? updateMutation : createMutation;
  const { showToast } = useToast();

  const [values, setValues] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? defaultStatus,
    priority: task?.priority ?? 'medium',
    due: task ? toDateInput(task.due_date) : defaultDue,
    assignee: task?.assignee ? String(task.assignee.id) : '',
  });
  const [titleError, setTitleError] = useState('');

  const set = (field) => (event) => setValues((v) => ({ ...v, [field]: event.target.value }));

  function handleSubmit(event) {
    event.preventDefault();
    const title = values.title.trim();
    if (!title) {
      setTitleError('Vui lòng nhập tiêu đề');
      return;
    }
    setTitleError('');
    const payload = {
      title,
      description: values.description.trim() || null,
      status: values.status,
      priority: values.priority,
      due_date: fromDateInput(values.due),
      assignee_id: values.assignee ? Number(values.assignee) : null,
    };
    // Khi sửa mà không đổi ngày thì không gửi, để giữ nguyên giờ hạn gốc.
    if (isEdit && values.due === toDateInput(task.due_date)) delete payload.due_date;
    const done = () => {
      showToast(isEdit ? 'Đã lưu công việc' : 'Đã tạo công việc', { variant: 'success' });
      onClose();
    };
    if (isEdit) {
      updateMutation.mutate({ id: task.id, ...payload }, { onSuccess: done });
    } else {
      createMutation.mutate(payload, { onSuccess: done });
    }
  }

  const memberOptions = (members ?? []).map((m) => ({
    value: String(m.user.id),
    label: m.user.full_name,
  }));
  // Người đang được giao có thể đã rời dự án: vẫn hiện để không mất giá trị.
  if (task?.assignee && !memberOptions.some((o) => o.value === String(task.assignee.id))) {
    memberOptions.push({ value: String(task.assignee.id), label: task.assignee.full_name });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Sửa công việc' : 'Thêm công việc'}
      closeOnBackdrop={false}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Huỷ
          </Button>
          <Button type="submit" form="task-form" loading={mutation.isPending}>
            {isEdit ? 'Lưu' : 'Thêm'}
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {mutation.isError && (
          <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
            {mutation.error.message}
          </p>
        )}
        <Input
          id="taskTitle"
          label="Tiêu đề"
          value={values.title}
          maxLength={200}
          autoFocus
          onChange={set('title')}
          error={titleError}
        />
        <Textarea
          id="taskDescription"
          label="Mô tả"
          rows={4}
          value={values.description}
          onChange={set('description')}
          hint="Không bắt buộc"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            id="taskStatus"
            label="Trạng thái"
            options={STATUSES}
            value={values.status}
            onChange={set('status')}
          />
          <Select
            id="taskPriority"
            label="Độ ưu tiên"
            options={PRIORITIES}
            value={values.priority}
            onChange={set('priority')}
          />
          <Input
            id="taskDue"
            type="date"
            label="Hạn hoàn thành"
            value={values.due}
            onChange={set('due')}
          />
          <Select
            id="taskAssignee"
            label="Người thực hiện"
            placeholder="Chưa giao"
            options={memberOptions}
            value={values.assignee}
            onChange={set('assignee')}
          />
        </div>
      </form>
    </Modal>
  );
}
