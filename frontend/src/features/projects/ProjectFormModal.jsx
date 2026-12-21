import { useState } from 'react';
import { Button, Input, Modal, Textarea } from '../../components/ui';
import { useCreateProject, useUpdateProject } from './useProjects.js';

// Tạo dự án mới (project = null) hoặc sửa dự án có sẵn.
// Cha nên đổi `key` mỗi lần mở để form reset về giá trị ban đầu.
export default function ProjectFormModal({ open, project, onClose }) {
  const isEdit = Boolean(project);
  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();
  const mutation = isEdit ? updateMutation : createMutation;

  const [name, setName] = useState(project?.name ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [nameError, setNameError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError('Vui lòng nhập tên dự án');
      return;
    }
    setNameError('');
    const values = { name: trimmedName, description: description.trim() || null };
    if (isEdit) {
      updateMutation.mutate({ id: project.id, ...values }, { onSuccess: onClose });
    } else {
      createMutation.mutate(values, { onSuccess: onClose });
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? 'Sửa dự án' : 'Tạo dự án'}
      size="md"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Huỷ
          </Button>
          <Button
            type="submit"
            form="project-form"
            size="sm"
            loading={mutation.isPending}
            loadingText="Đang lưu..."
          >
            {isEdit ? 'Lưu' : 'Tạo dự án'}
          </Button>
        </>
      }
    >
      <form id="project-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {mutation.isError && (
          <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
            {mutation.error.message}
          </p>
        )}
        <Input
          id="projectName"
          label="Tên dự án"
          value={name}
          maxLength={150}
          autoFocus
          onChange={(event) => setName(event.target.value)}
          error={nameError}
        />
        <Textarea
          id="projectDescription"
          label="Mô tả (không bắt buộc)"
          rows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </form>
    </Modal>
  );
}
