import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui';
import DeleteProjectModal from '../features/projects/DeleteProjectModal.jsx';
import MembersPanel from '../features/projects/MembersPanel.jsx';
import { formatDate, RoleBadge } from '../features/projects/ProjectCard.jsx';
import ProjectFormModal from '../features/projects/ProjectFormModal.jsx';
import { isOwner, useProject } from '../features/projects/useProjects.js';
import TaskBoardSection from '../features/tasks/TaskBoardSection.jsx';
import TaskDetailModal from '../features/tasks/TaskDetailModal.jsx';

const TABS = [
  { id: 'tasks', label: 'Công việc' },
  { id: 'members', label: 'Thành viên' },
];

// Tab và task đang mở nằm trên URL (?tab=members, ?task=12) để chia sẻ link hoặc mở từ thông báo.
export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: project, isPending, isError, error, refetch } = useProject(projectId);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const tab = searchParams.get('tab') === 'members' ? 'members' : 'tasks';
  const openTaskId = searchParams.get('task');

  function updateParams(changes) {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) =>
      value ? next.set(key, value) : next.delete(key),
    );
    setSearchParams(next);
  }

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
            <Button variant="secondary" className="mt-4" onClick={() => refetch()}>
              Thử lại
            </Button>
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
            <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
              Sửa
            </Button>
            <Button variant="danger" size="sm" onClick={() => setDeleting(true)}>
              Xoá
            </Button>
          </div>
        )}
      </div>
      <p className="mt-4 whitespace-pre-line break-words">
        {project.description || <span className="text-muted">Chưa có mô tả</span>}
      </p>

      <div role="tablist" aria-label="Nội dung dự án" className="mt-6 flex gap-1 border-b border-border">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => updateParams({ tab: t.id === 'tasks' ? null : t.id })}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mt-4">
        {tab === 'tasks' ? (
          <TaskBoardSection
            projectId={project.id}
            onOpenTask={(task) => updateParams({ task: String(task.id) })}
          />
        ) : (
          <div className="max-w-2xl">
            <MembersPanel
              project={project}
              onLeft={() => navigate('/projects', { replace: true })}
            />
          </div>
        )}
      </div>

      {openTaskId && (
        <TaskDetailModal
          key={openTaskId}
          taskId={openTaskId}
          project={project}
          onClose={() => updateParams({ task: null })}
        />
      )}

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
