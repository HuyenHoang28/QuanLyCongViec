import { assigneeLabel, formatDateTime } from '../dashboard/format.js';
import { OutcomeBadge, PriorityBadge, StatusBadge } from '../dashboard/StatusBadge.jsx';

export default function ReportsTable({ tasks }) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-muted/40 bg-white p-8 text-center text-muted">
        Không có công việc phù hợp với bộ lọc hiện tại.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-muted/10 text-muted">
          <tr>
            <th className="px-3 py-3 font-medium">Công việc</th>
            <th className="px-3 py-3 font-medium">Dự án</th>
            <th className="px-3 py-3 font-medium">Người được giao</th>
            <th className="px-3 py-3 font-medium">Trạng thái</th>
            <th className="px-3 py-3 font-medium">Ưu tiên</th>
            <th className="px-3 py-3 font-medium">Ngày tạo</th>
            <th className="px-3 py-3 font-medium">Hạn hoàn thành</th>
            <th className="px-3 py-3 font-medium">Ngày hoàn thành</th>
            <th className="px-3 py-3 font-medium">Tình trạng</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="border-t border-muted/15">
              <td className="px-3 py-3 font-medium">{task.title}</td>
              <td className="px-3 py-3">{task.project_name}</td>
              <td className="px-3 py-3">{assigneeLabel(task.assignee_name)}</td>
              <td className="px-3 py-3">
                <StatusBadge status={task.status} />
              </td>
              <td className="px-3 py-3">
                <PriorityBadge priority={task.priority} />
              </td>
              <td className="whitespace-nowrap px-3 py-3">{formatDateTime(task.created_at)}</td>
              <td className="whitespace-nowrap px-3 py-3">{formatDateTime(task.due_date)}</td>
              <td className="whitespace-nowrap px-3 py-3">{formatDateTime(task.completed_at)}</td>
              <td className="px-3 py-3">
                <OutcomeBadge outcome={task.outcome} label={task.outcome_label} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
