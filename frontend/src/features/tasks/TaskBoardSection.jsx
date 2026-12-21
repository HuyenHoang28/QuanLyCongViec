import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, EmptyState, ErrorState, Input, Select } from '../../components/ui';
import { useMembers } from '../projects/useMembers.js';
import KanbanBoard from './KanbanBoard.jsx';
import TaskCalendar from './TaskCalendar.jsx';
import TaskFormModal from './TaskFormModal.jsx';
import { isOverdue, PRIORITIES } from './taskMeta.js';
import { useTasks } from './useTasks.js';

function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function BoardSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-3" role="status" aria-label="Đang tải công việc">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-64 animate-pulse rounded-[var(--radius-card)] bg-muted/15" />
      ))}
    </div>
  );
}

const EMPTY_FILTERS = { search: '', assignee: '', priority: '', overdueOnly: false };

const VIEWS = [
  { id: 'kanban', label: 'Kanban' },
  { id: 'calendar', label: 'Lịch' },
];

export default function TaskBoardSection({ projectId, onOpenTask }) {
  // Chế độ xem nằm trên URL (?view=calendar) để F5 hay chia sẻ link vẫn giữ.
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get('view') === 'calendar' ? 'calendar' : 'kanban';
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [form, setForm] = useState(null); // null | { status, due }
  const [formKey, setFormKey] = useState(0);
  const search = useDebouncedValue(filters.search.trim());
  const { data: members } = useMembers(projectId);

  // Tìm theo tiêu đề và người thực hiện lọc ở backend; độ ưu tiên và quá hạn lọc tại chỗ.
  const serverFilters = useMemo(
    () => ({ q: search, assignee_id: filters.assignee }),
    [search, filters.assignee],
  );
  const { data: tasks, isPending, isError, error, refetch, isFetching } = useTasks(
    projectId,
    serverFilters,
    { enabled: view === 'kanban' },
  );

  const matches = (t) =>
    (!filters.priority || t.priority === filters.priority) &&
    (!filters.overdueOnly || isOverdue(t));
  const visible = (tasks ?? []).filter(matches);
  const filtering =
    filters.search.trim() || filters.assignee || filters.priority || filters.overdueOnly;

  function openForm(status = 'todo', due = '') {
    setFormKey((k) => k + 1);
    setForm({ status, due });
  }

  function changeView(next) {
    setSearchParams((params) => {
      const updated = new URLSearchParams(params);
      if (next === 'kanban') updated.delete('view');
      else updated.set('view', next);
      return updated;
    });
  }

  const set = (field) => (event) =>
    setFilters((f) => ({
      ...f,
      [field]: event.target.type === 'checkbox' ? event.target.checked : event.target.value,
    }));

  let content;
  if (view === 'calendar') {
    content = (
      <TaskCalendar
        projectId={projectId}
        serverFilters={serverFilters}
        matches={matches}
        onOpenTask={onOpenTask}
        onAddOnDate={(day) => openForm('todo', day)}
      />
    );
  } else if (isPending) {
    content = <BoardSkeleton />;
  } else if (isError) {
    content = <ErrorState message={error.message} onRetry={() => refetch()} />;
  } else if (tasks.length === 0 && !filtering) {
    content = (
      <EmptyState
        title="Chưa có công việc nào"
        description="Thêm công việc đầu tiên, giao cho thành viên và theo dõi trên bảng Kanban."
        action={<Button onClick={() => openForm()}>+ Thêm công việc</Button>}
      />
    );
  } else {
    content = (
      <>
        {visible.length === 0 && (
          <p className="mb-3 text-sm text-muted">Không có công việc nào khớp bộ lọc.</p>
        )}
        <KanbanBoard
          projectId={projectId}
          tasks={visible}
          onOpen={onOpenTask}
          onAdd={openForm}
        />
      </>
    );
  }

  return (
    <section aria-labelledby="board-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="board-title" className="flex items-center gap-2 text-lg font-semibold">
          Công việc
          {view === 'kanban' && isFetching && !isPending && (
            <span className="text-xs font-normal text-muted">Đang cập nhật...</span>
          )}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Chế độ xem"
            className="flex rounded-[var(--radius-control)] border border-border bg-surface p-0.5"
          >
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={view === v.id}
                onClick={() => changeView(v.id)}
                className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
                  view === v.id ? 'bg-primary text-white' : 'text-muted hover:text-ink'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <Button size="sm" className="sm:px-4 sm:py-2 sm:text-base" onClick={() => openForm()}>
            + Thêm
          </Button>
        </div>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))_auto] lg:items-center">
        <Input
          id="taskSearch"
          type="search"
          placeholder="Tìm theo tiêu đề..."
          aria-label="Tìm công việc"
          value={filters.search}
          onChange={set('search')}
        />
        <Select
          id="filterAssignee"
          aria-label="Lọc theo người thực hiện"
          placeholder="Mọi người thực hiện"
          options={(members ?? []).map((m) => ({ value: String(m.user.id), label: m.user.full_name }))}
          value={filters.assignee}
          onChange={set('assignee')}
        />
        <Select
          id="filterPriority"
          aria-label="Lọc theo độ ưu tiên"
          placeholder="Mọi độ ưu tiên"
          options={PRIORITIES}
          value={filters.priority}
          onChange={set('priority')}
        />
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={filters.overdueOnly}
              onChange={set('overdueOnly')}
              className="h-4 w-4 accent-primary"
            />
            Quá hạn
          </label>
          {filtering && (
            <Button variant="ghost" size="sm" onClick={() => setFilters(EMPTY_FILTERS)}>
              Xoá lọc
            </Button>
          )}
        </div>
      </div>

      <div className="mt-4">{content}</div>

      <TaskFormModal
        key={formKey}
        projectId={projectId}
        open={Boolean(form)}
        defaultStatus={form?.status}
        defaultDue={form?.due}
        onClose={() => setForm(null)}
      />
    </section>
  );
}
