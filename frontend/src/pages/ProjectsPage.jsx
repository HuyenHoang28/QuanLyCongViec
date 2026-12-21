import { useState } from 'react';
import { Button, EmptyState, ErrorState, Input } from '../components/ui';
import DeleteProjectModal from '../features/projects/DeleteProjectModal.jsx';
import ProjectCard from '../features/projects/ProjectCard.jsx';
import ProjectFormModal from '../features/projects/ProjectFormModal.jsx';
import { useProjects } from '../features/projects/useProjects.js';

function LoadingGrid() {
  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(16rem,1fr))]"
      role="status"
      aria-label="Đang tải"
    >
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-36 animate-pulse rounded-[var(--radius-card)] bg-muted/15" />
      ))}
    </div>
  );
}

export default function ProjectsPage() {
  const { data: projects, isPending, isError, error, refetch, isFetching } = useProjects();
  const [search, setSearch] = useState('');
  // form: null = đóng; { project: null } = tạo mới; { project } = sửa. `key` để reset form.
  const [form, setForm] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [deleting, setDeleting] = useState(null);

  function openForm(project = null) {
    setFormKey((k) => k + 1);
    setForm({ project });
  }

  const keyword = search.trim().toLowerCase();
  const visible = (projects ?? []).filter((p) => p.name.toLowerCase().includes(keyword));

  let content;
  if (isPending) {
    content = <LoadingGrid />;
  } else if (isError) {
    content = (
      <ErrorState
        message={error.message}
        onRetry={() => refetch()}
        retryLabel={isFetching ? 'Đang thử lại...' : 'Thử lại'}
      />
    );
  } else if (projects.length === 0) {
    content = (
      <EmptyState
        title="Chưa có dự án nào"
        description="Tạo dự án đầu tiên, hoặc nhờ chủ dự án thêm bạn làm thành viên."
        action={<Button onClick={() => openForm()}>Tạo dự án</Button>}
      />
    );
  } else if (visible.length === 0) {
    content = (
      <EmptyState
        title="Không tìm thấy dự án"
        description={`Không có dự án nào khớp với “${search.trim()}”.`}
      />
    );
  } else {
    content = (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(16rem,1fr))]">
        {visible.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onEdit={openForm}
            onDelete={setDeleting}
          />
        ))}
      </div>
    );
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold sm:text-2xl">Dự án</h1>
        <Button size="sm" className="sm:px-4 sm:py-2 sm:text-base" onClick={() => openForm()}>
          + Tạo dự án
        </Button>
      </div>

      {projects?.length > 0 && (
        <div className="mt-4 sm:max-w-xs">
          <Input
            id="projectSearch"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm theo tên dự án..."
            aria-label="Tìm dự án"
          />
        </div>
      )}

      <div className="mt-6">{content}</div>

      <ProjectFormModal
        key={formKey}
        open={Boolean(form)}
        project={form?.project ?? null}
        onClose={() => setForm(null)}
      />
      <DeleteProjectModal project={deleting} onClose={() => setDeleting(null)} />
    </section>
  );
}
