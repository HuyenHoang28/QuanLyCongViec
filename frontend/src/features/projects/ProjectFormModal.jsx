import { useState } from 'react';
import AuthField from '../auth/AuthField.jsx';
import TempModal, { TempButton } from './TempModal.jsx';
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
    <TempModal open={open} title={isEdit ? 'Sửa dự án' : 'Tạo dự án'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {mutation.isError && (
          <p role="alert" className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            {mutation.error.message}
          </p>
        )}
        <AuthField
          id="projectName"
          label="Tên dự án"
          value={name}
          maxLength={150}
          autoFocus
          onChange={(event) => setName(event.target.value)}
          error={nameError}
        />
        <div>
          <label htmlFor="projectDescription" className="block text-sm font-medium">
            Mô tả <span className="font-normal text-muted">(không bắt buộc)</span>
          </label>
          <textarea
            id="projectDescription"
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="mt-1 block w-full resize-y rounded-md border border-muted/40 bg-white px-3 py-2 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div className="flex justify-end gap-2">
          <TempButton variant="secondary" onClick={onClose}>
            Huỷ
          </TempButton>
          <TempButton type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Đang lưu...' : isEdit ? 'Lưu' : 'Tạo dự án'}
          </TempButton>
        </div>
      </form>
    </TempModal>
  );
}
