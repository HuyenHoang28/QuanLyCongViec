import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DeleteProjectModal from '../features/projects/DeleteProjectModal.jsx';
import { formatDate, RoleBadge } from '../features/projects/ProjectCard.jsx';
import ProjectFormModal from '../features/projects/ProjectFormModal.jsx';
import { TempButton } from '../features/projects/TempModal.jsx';
import { isOwner, useProject } from '../features/projects/useProjects.js';

// Tạm thời: chỉ thông tin dự án. Thành viên và Kanban task làm ở PR sau.
export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { data: project, isPending, isError, error, refetch } = useProject(projectId);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const backLink = (
    <Link to="/projects" className="text-sm font-medium text-primary hover:underline">
      ← Danh sách dự án
    </Link>
  );

  if (isPending) {
    return (
      <section role="status" aria-label="Đang tải">
        {backLink}
        <div className="mt-4 h-8 w-2/3 animate-pulse rounded bg-muted/15" />
        <div className="mt-3 h-4 w-full animate-pulse rounded bg-muted/15" />
      </section>
    );
  }

  if (isError) {
    // Backend trả 404 cho cả dự án không tồn tại lẫn dự án mình không tham gia.
    return (
      <section>
        {backLink}
        <div className="mt-4 rounded-lg border border-danger/30 bg-white p-8 text-center">
          <p className="text-danger">{error.message}</p>
          {error.status !== 404 && (
            <TempButton variant="secondary" className="mt-4" onClick={() => refetch()}>
              Thử lại
            </TempButton>
          )}
        </div>
      </section>
    );
  }

  return (
    <section>
      {backLink}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="break-words text-2xl font-bold">{project.name}</h1>
            <RoleBadge role={project.my_role} />
          </div>
          <p className="mt-1 text-xs text-muted">Tạo ngày {formatDate(project.created_at)}</p>
        </div>
        {isOwner(project) && (
          <div className="flex gap-2">
            <TempButton variant="secondary" onClick={() => setEditing(true)}>
              Sửa
            </TempButton>
            <TempButton variant="danger" onClick={() => setDeleting(true)}>
              Xoá
            </TempButton>
          </div>
        )}
      </div>
      <p className="mt-4 whitespace-pre-line break-words">
        {project.description || <span className="text-muted">Chưa có mô tả</span>}
      </p>

      <p className="mt-8 rounded-lg border border-dashed border-muted/40 bg-white p-8 text-center text-muted">
        Bảng công việc đang được phát triển.
      </p>

      {editing && (
        <ProjectFormModal open project={project} onClose={() => setEditing(false)} />
      )}
      <DeleteProjectModal
        project={deleting ? project : null}
        onClose={() => setDeleting(false)}
        onDeleted={() => navigate('/projects', { replace: true })}
      />
    </section>
  );
}
