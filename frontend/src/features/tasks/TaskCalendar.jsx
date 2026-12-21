import { useState } from 'react';
import { Badge, Button, ErrorState } from '../../components/ui';
import { formatDate, isOverdue, priorityOf, statusOf, toDateInput } from './taskMeta.js';
import { useTasks } from './useTasks.js';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const MAX_CHIPS = 3;

const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);

// Các ô của lịch tháng: bắt đầu từ thứ Hai, đủ số tuần để chứa cả tháng.
function buildGrid(month) {
  const first = startOfMonth(month);
  const offset = (first.getDay() + 6) % 7; // getDay(): 0 = CN
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const total = Math.ceil((offset + daysInMonth) / 7) * 7;
  const start = addDays(first, -offset);
  return Array.from({ length: total }, (_, i) => addDays(start, i));
}

// Màu chip theo trạng thái; quá hạn luôn đỏ.
function chipClass(task) {
  if (isOverdue(task)) return 'bg-danger-soft text-danger';
  if (task.status === 'done') return 'bg-success-soft text-success line-through';
  if (task.status === 'doing') return 'bg-info-soft text-info';
  return 'bg-surface-muted text-ink border border-border';
}

function DayTaskList({ dayKey, tasks, onOpenTask, onAddOnDate }) {
  const date = new Date(`${dayKey}T00:00:00`);
  const title = date.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' });

  return (
    <section aria-label={`Công việc ngày ${formatDate(date)}`} className="mt-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold first-letter:uppercase">{title}</h3>
        <Button size="sm" variant="secondary" onClick={() => onAddOnDate(dayKey)}>
          + Thêm hạn ngày này
        </Button>
      </div>
      {tasks.length === 0 ? (
        <p className="text-sm text-muted">Không có công việc nào hết hạn ngày này.</p>
      ) : (
        <ul className="space-y-2">
          {tasks.map((task) => {
            const status = statusOf(task.status);
            const priority = priorityOf(task.priority);
            return (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => onOpenTask(task)}
                  className="flex w-full flex-wrap items-center gap-2 rounded-[var(--radius-control)] border border-border bg-surface p-3 text-left hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span
                    className={`min-w-0 flex-1 break-words text-sm font-medium ${
                      task.status === 'done' ? 'text-muted line-through' : ''
                    }`}
                  >
                    {task.title}
                  </span>
                  <Badge variant={isOverdue(task) ? 'danger' : status.badge}>
                    {isOverdue(task) ? 'Quá hạn' : status.label}
                  </Badge>
                  <Badge variant={priority.badge}>{priority.label}</Badge>
                  <span className="text-xs text-muted">
                    {task.assignee ? task.assignee.full_name : 'Chưa giao'}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// Lịch tháng theo hạn hoàn thành. Chỉ tải task có hạn nằm trong các ô đang hiện.
export default function TaskCalendar({ projectId, serverFilters, matches, onOpenTask, onAddOnDate }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const todayKey = toDateInput(new Date());
  const [selected, setSelected] = useState(todayKey);

  const grid = buildGrid(month);
  const rangeFilters = {
    ...serverFilters,
    due_from: grid[0].toISOString(),
    due_to: new Date(addDays(grid[grid.length - 1], 1).getTime() - 1).toISOString(),
  };
  const { data: tasks, isPending, isError, error, refetch, isFetching } = useTasks(
    projectId,
    rangeFilters,
  );

  const byDay = {};
  (tasks ?? []).filter(matches).forEach((task) => {
    const key = toDateInput(task.due_date);
    (byDay[key] ??= []).push(task);
  });
  const inMonthCount = Object.entries(byDay)
    .filter(([key]) => new Date(`${key}T00:00:00`).getMonth() === month.getMonth())
    .reduce((sum, [, list]) => sum + list.length, 0);

  function goMonth(delta) {
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));
  }

  function goToday() {
    setMonth(startOfMonth(new Date()));
    setSelected(todayKey);
  }

  const monthLabel = month.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' });

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => goMonth(-1)} aria-label="Tháng trước">
            ‹
          </Button>
          <h3 className="min-w-36 text-center font-semibold first-letter:uppercase" aria-live="polite">
            {monthLabel}
          </h3>
          <Button variant="ghost" size="sm" onClick={() => goMonth(1)} aria-label="Tháng sau">
            ›
          </Button>
        </div>
        <Button variant="secondary" size="sm" onClick={goToday}>
          Hôm nay
        </Button>
        <span className="w-full text-xs text-muted sm:ml-auto sm:w-auto">
          {isFetching ? 'Đang tải...' : `${inMonthCount} công việc có hạn trong tháng`}
        </span>
      </div>

      {isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : (
        <div
          className={`overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface ${
            isPending ? 'animate-pulse' : ''
          }`}
        >
          <div className="grid grid-cols-7 border-b border-border bg-surface-muted text-center text-xs font-semibold text-muted">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {grid.map((date) => {
              const key = toDateInput(date);
              const dayTasks = byDay[key] ?? [];
              const inMonth = date.getMonth() === month.getMonth();
              const isToday = key === todayKey;
              const isSelected = key === selected;
              const hasOverdue = dayTasks.some((t) => isOverdue(t));

              return (
                <div
                  key={key}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`${formatDate(date)}: ${dayTasks.length} công việc`}
                  onClick={() => setSelected(key)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelected(key);
                    }
                  }}
                  className={`min-h-14 cursor-pointer border-b border-r border-border p-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:min-h-24 sm:p-1.5 [&:nth-child(7n)]:border-r-0 ${
                    isSelected ? 'bg-primary-subtle' : inMonth ? 'hover:bg-surface-muted' : 'bg-surface-muted/60'
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                      isToday
                        ? 'bg-primary font-bold text-white'
                        : inMonth
                          ? 'text-ink'
                          : 'text-muted/60'
                    }`}
                  >
                    {date.getDate()}
                  </span>

                  {/* Điện thoại: chỉ hiện chấm + số lượng; danh sách xem ở dưới lịch. */}
                  {dayTasks.length > 0 && (
                    <span className="mt-1 flex items-center gap-0.5 sm:hidden" aria-hidden="true">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${hasOverdue ? 'bg-danger' : 'bg-primary'}`}
                      />
                      <span className="text-[0.65rem] text-muted">{dayTasks.length}</span>
                    </span>
                  )}

                  <ul className="mt-1 hidden space-y-0.5 sm:block">
                    {dayTasks.slice(0, MAX_CHIPS).map((task) => (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onOpenTask(task);
                          }}
                          title={task.title}
                          className={`block w-full truncate rounded px-1.5 py-0.5 text-left text-xs hover:ring-1 hover:ring-primary ${chipClass(task)}`}
                        >
                          {task.title}
                        </button>
                      </li>
                    ))}
                    {dayTasks.length > MAX_CHIPS && (
                      <li className="px-1.5 text-xs text-muted">+{dayTasks.length - MAX_CHIPS} khác</li>
                    )}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <p className="mt-2 text-xs text-muted">
        Lịch chỉ hiện công việc có hạn hoàn thành. Việc chưa có hạn xem ở chế độ Kanban.
      </p>

      {selected && (
        <DayTaskList
          dayKey={selected}
          tasks={byDay[selected] ?? []}
          onOpenTask={onOpenTask}
          onAddOnDate={onAddOnDate}
        />
      )}
    </div>
  );
}
