import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Avatar, Badge } from '../../components/ui';
import { formatDate, isOverdue, priorityOf } from './taskMeta.js';

// Nội dung thẻ, dùng chung cho thẻ trong cột và thẻ "bay" theo chuột khi kéo (DragOverlay).
export function TaskCardBody({ task, dragging = false }) {
  const priority = priorityOf(task.priority);
  const overdue = isOverdue(task);

  return (
    <div
      className={`rounded-[var(--radius-control)] border bg-surface p-3 text-left shadow-[var(--shadow-card)] ${
        dragging ? 'rotate-2 border-primary shadow-[var(--shadow-modal)]' : 'border-border'
      }`}
    >
      <p
        className={`break-words text-sm font-medium ${
          task.status === 'done' ? 'text-muted line-through' : 'text-ink'
        }`}
      >
        {task.title}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <Badge variant={priority.badge}>{priority.label}</Badge>
        {task.due_date && (
          <Badge variant={overdue ? 'danger' : 'neutral'}>
            {overdue ? 'Quá hạn ' : 'Hạn '}
            {formatDate(task.due_date)}
          </Badge>
        )}
        <span className="ml-auto">
          {task.assignee ? (
            <Avatar name={task.assignee.full_name} size="xs" />
          ) : (
            <span className="text-xs text-muted">Chưa giao</span>
          )}
        </span>
      </div>
    </div>
  );
}

// Cả thẻ là một nút: bấm để mở chi tiết, giữ và kéo để đổi cột.
export default function TaskCard({ task, onOpen }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={isDragging ? 'opacity-40' : ''}
    >
      <button
        type="button"
        onClick={() => onOpen(task)}
        className="block w-full touch-manipulation rounded-[var(--radius-control)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        aria-label={`${task.title}. Bấm để xem chi tiết, giữ để kéo sang cột khác`}
        {...attributes}
        {...listeners}
      >
        <TaskCardBody task={task} />
      </button>
    </li>
  );
}
