import { useState } from 'react';
import DeleteProjectModal from '../features/projects/DeleteProjectModal.jsx';
import ProjectCard from '../features/projects/ProjectCard.jsx';
import ProjectFormModal from '../features/projects/ProjectFormModal.jsx';
import { TempButton } from '../features/projects/TempModal.jsx';
import { useProjects } from '../features/projects/useProjects.js';

function LoadingGrid() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4" role="status" aria-label="Đang tải">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-36 animate-pulse rounded-lg bg-muted/15" />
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
      <div className="rounded-lg border border-danger/30 bg-white p-8 text-center">
        <p className="text-danger">{error.message}</p>
        <TempButton
          variant="secondary"
          className="mt-4"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          {isFetching ? 'Đang thử lại...' : 'Thử lại'}
        </TempButton>
      </div>
    );
  } else if (projects.length === 0) {
    content = (
      <div className="rounded-lg border border-dashed border-muted/40 bg-white p-8 text-center">
        <p className="font-semibold">Chưa có dự án nào</p>
        <p className="mt-1 text-sm text-muted">
          Tạo dự án đầu tiên, hoặc nhờ chủ dự án thêm bạn làm thành viên.
        </p>
        <TempButton className="mt-4" onClick={() => openForm()}>
          Tạo dự án
        </TempButton>
      </div>
    );
  } else if (visible.length === 0) {
    content = (
      <p className="rounded-lg border border-dashed border-muted/40 bg-white p-8 text-center text-muted">
        Không có dự án nào khớp với “{search.trim()}”.
      </p>
    );
  } else {
    content = (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4">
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
        <h1 className="text-2xl font-bold">Dự án</h1>
        <TempButton onClick={() => openForm()}>+ Tạo dự án</TempButton>
      </div>

      {projects?.length > 0 && (
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Tìm theo tên dự án..."
          aria-label="Tìm dự án"
          className="mt-4 block w-full rounded-md border border-muted/40 bg-white px-3 py-2 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 sm:max-w-xs"
        />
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
