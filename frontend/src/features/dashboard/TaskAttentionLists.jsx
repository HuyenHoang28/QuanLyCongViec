import { assigneeLabel, formatDateTime } from './format.js';
import { PriorityBadge, StatusBadge } from './StatusBadge.jsx';

function TaskTable({ tasks }) {
  if (tasks.length === 0) {
    return <p className="px-4 py-6 text-center text-sm text-muted">Không có công việc trong nhóm này.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-muted/10 text-muted">
          <tr>
            <th className="px-3 py-2 font-medium">Công việc</th>
            <th className="px-3 py-2 font-medium">Dự án</th>
            <th className="px-3 py-2 font-medium">Người được giao</th>
            <th className="px-3 py-2 font-medium">Hạn</th>
            <th className="px-3 py-2 font-medium">Ưu tiên</th>
            <th className="px-3 py-2 font-medium">Trạng thái</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="border-t border-muted/15">
              <td className="px-3 py-2 font-medium">{task.title}</td>
              <td className="px-3 py-2">{task.project_name}</td>
              <td className="px-3 py-2">{assigneeLabel(task.assignee_name)}</td>
              <td className="whitespace-nowrap px-3 py-2">{formatDateTime(task.due_date)}</td>
              <td className="px-3 py-2">
                <PriorityBadge priority={task.priority} />
              </td>
              <td className="px-3 py-2">
                <StatusBadge status={task.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TaskGroup({ title, tone, tasks }) {
  return (
    <article className="overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-muted/15 px-4 py-3">
        <h2 className="font-semibold">{title}</h2>
        <span className={`text-sm font-semibold ${tone}`}>{tasks.length}</span>
      </div>
      <TaskTable tasks={tasks} />
    </article>
  );
}

export default function TaskAttentionLists({ overdue, today, upcoming }) {
  return (
    <section className="grid gap-4">
      <TaskGroup title="Công việc quá hạn" tone="text-danger" tasks={overdue} />
      <TaskGroup title="Công việc đến hạn hôm nay" tone="text-primary" tasks={today} />
      <TaskGroup title="Công việc sắp đến hạn" tone="text-muted" tasks={upcoming} />
    </section>
  );
}
