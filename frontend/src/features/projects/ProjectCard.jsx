import { Link } from 'react-router-dom';
import { isOwner } from './useProjects.js';

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('vi-VN');
}

export function RoleBadge({ role }) {
  const owner = role === 'owner';
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
        owner ? 'bg-primary/10 text-primary' : 'bg-muted/10 text-muted'
      }`}
    >
      {owner ? 'Chủ dự án' : 'Thành viên'}
    </span>
  );
}

// Cả thẻ bấm được (link phủ bằng ::after); nút Sửa/Xoá nằm trên link nhờ `relative z-10`.
export default function ProjectCard({ project, onEdit, onDelete }) {
  return (
    <article className="relative flex flex-col rounded-lg border border-muted/20 bg-white p-4 shadow-sm transition hover:border-primary/40 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <h2 className="min-w-0 break-words text-lg font-semibold">
          <Link
            to={`/projects/${project.id}`}
            className="after:absolute after:inset-0 after:rounded-lg focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary"
          >
            {project.name}
          </Link>
        </h2>
        <RoleBadge role={project.my_role} />
      </div>
      <p className="mt-2 line-clamp-2 min-h-10 text-sm break-words text-muted">
        {project.description || 'Chưa có mô tả'}
      </p>
      <div className="mt-auto flex min-h-8 items-center justify-between gap-2 pt-4">
        <p className="text-xs text-muted">Tạo ngày {formatDate(project.created_at)}</p>
        {isOwner(project) && (
          <div className="relative z-10 flex gap-1">
            <button
              type="button"
              onClick={() => onEdit(project)}
              className="rounded-md px-2 py-1 text-sm font-medium text-primary hover:bg-primary/10"
            >
              Sửa
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              className="rounded-md px-2 py-1 text-sm font-medium text-danger hover:bg-danger/10"
            >
              Xoá
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
