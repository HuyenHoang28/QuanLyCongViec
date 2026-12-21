import { PRESET_OPTIONS, PRIORITY_OPTIONS } from './labels.js';

const fieldClass =
  'mt-1 block w-full rounded-md border border-muted/40 bg-white px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30';

export default function DashboardFilters({
  filters,
  onChange,
  projects = [],
  members,
  showAssignee = false,
}) {
  const usingRange = Boolean(filters.dueFrom || filters.dueTo);

  function update(patch) {
    onChange({ ...filters, ...patch });
  }

  function handlePreset(preset) {
    update({ preset, dueFrom: '', dueTo: '' });
  }

  function handleRange(name, value) {
    update({
      [name]: value,
      preset: '',
    });
  }

  function handleProject(value) {
    update({
      projectId: value,
      assigneeId: '',
    });
  }

  return (
    <section className="rounded-xl bg-white p-4 shadow-sm">
      <div className="flex flex-wrap gap-2">
        {PRESET_OPTIONS.map((option) => {
          const active = !usingRange && filters.preset === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => handlePreset(option.value)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                active ? 'bg-primary text-white' : 'bg-muted/10 text-muted hover:bg-muted/20'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="block text-sm font-medium">
          Dự án
          <select
            className={fieldClass}
            value={filters.projectId}
            onChange={(event) => handleProject(event.target.value)}
          >
            <option value="">Tất cả dự án</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium">
          Mức độ ưu tiên
          <select
            className={fieldClass}
            value={filters.priority}
            onChange={(event) => update({ priority: event.target.value })}
          >
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {showAssignee && (
          <label className="block text-sm font-medium">
            Người được giao
            <select
              className={fieldClass}
              value={filters.assigneeId}
              onChange={(event) => update({ assigneeId: event.target.value })}
            >
              <option value="">Tất cả thành viên</option>
              {(members || []).map((member) => (
                <option key={member.user.id} value={member.user.id}>
                  {member.user.full_name}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="block text-sm font-medium">
          Từ ngày
          <input
            type="date"
            className={fieldClass}
            value={filters.dueFrom}
            onChange={(event) => handleRange('dueFrom', event.target.value)}
          />
        </label>

        <label className="block text-sm font-medium">
          Đến ngày
          <input
            type="date"
            className={fieldClass}
            value={filters.dueTo}
            onChange={(event) => handleRange('dueTo', event.target.value)}
          />
        </label>
      </div>
    </section>
  );
}
