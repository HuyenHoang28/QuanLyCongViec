import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useRef, useState } from 'react';
import { Badge, useToast } from '../../components/ui';
import TaskCard, { TaskCardBody } from './TaskCard.jsx';
import { STATUSES } from './taskMeta.js';
import { useUpdateTask } from './useTasks.js';

// Thông báo cho trình đọc màn hình khi kéo-thả bằng bàn phím.
const columnLabel = (id) => STATUSES.find((s) => s.value === id)?.label ?? '';
const announcements = {
  onDragStart: ({ active }) => `Đang cầm "${active.data.current?.task.title}".`,
  onDragOver: ({ over }) => (over ? `Đang ở trên cột ${columnLabel(over.id)}.` : 'Ngoài các cột.'),
  onDragEnd: ({ over }) => (over ? `Đã thả vào cột ${columnLabel(over.id)}.` : 'Đã huỷ kéo.'),
  onDragCancel: () => 'Đã huỷ kéo.',
};

function Column({ status, tasks, onOpen, onAdd }) {
  const { setNodeRef, isOver } = useDroppable({ id: status.value });

  return (
    <section
      ref={setNodeRef}
      aria-label={`Cột ${status.label}`}
      className={`flex w-[85vw] max-w-sm shrink-0 snap-start flex-col rounded-[var(--radius-card)] border p-3 transition-colors md:w-auto md:max-w-none md:shrink ${
        isOver ? 'border-primary bg-primary-subtle' : 'border-border bg-surface-muted'
      }`}
    >
      <header className="mb-3 flex items-center gap-2">
        <h3 className="font-semibold">{status.label}</h3>
        <Badge variant={status.badge}>{tasks.length}</Badge>
        <button
          type="button"
          onClick={() => onAdd(status.value)}
          className="ml-auto rounded-md px-2 py-0.5 text-lg leading-none text-muted hover:bg-muted/10 hover:text-primary"
          aria-label={`Thêm công việc vào cột ${status.label}`}
        >
          +
        </button>
      </header>
      <ul className="ui-scrollbar flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto md:max-h-[65vh]">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onOpen={onOpen} />
        ))}
        {tasks.length === 0 && (
          <li className="rounded-[var(--radius-control)] border border-dashed border-border py-6 text-center text-xs text-muted">
            Thả công việc vào đây
          </li>
        )}
      </ul>
    </section>
  );
}

export default function KanbanBoard({ projectId, tasks, onOpen, onAdd }) {
  const updateMutation = useUpdateTask(projectId);
  const { showToast } = useToast();
  const [activeTask, setActiveTask] = useState(null);
  const lastDragEnd = useRef(0);

  // Chuột: kéo 5px mới tính là kéo, để bấm vẫn mở chi tiết.
  // Cảm ứng: giữ 200ms rồi kéo, để vuốt vẫn cuộn được trang.
  // Bàn phím: Space để cầm/thả, mũi tên để di chuyển, Enter vẫn mở chi tiết.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  );

  function handleDragEnd({ active, over }) {
    setActiveTask(null);
    lastDragEnd.current = Date.now();
    const task = active.data.current?.task;
    if (!task || !over || over.id === task.status) return;
    updateMutation.mutate(
      { id: task.id, status: over.id },
      {
        onError: (err) =>
          showToast(`Không chuyển được "${task.title}": ${err.message}`, { variant: 'danger' }),
      },
    );
  }

  // Trình duyệt có thể bắn "click" ngay sau khi thả: bỏ qua để không mở nhầm chi tiết.
  function handleOpen(task) {
    if (Date.now() - lastDragEnd.current > 250) onOpen(task);
  }

  return (
    <DndContext
      sensors={sensors}
      accessibility={{ announcements }}
      onDragStart={({ active }) => setActiveTask(active.data.current?.task ?? null)}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveTask(null)}
    >
      <div className="ui-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0">
        {STATUSES.map((status) => (
          <Column
            key={status.value}
            status={status}
            tasks={tasks.filter((t) => t.status === status.value)}
            onOpen={handleOpen}
            onAdd={onAdd}
          />
        ))}
      </div>
      <DragOverlay>{activeTask && <TaskCardBody task={activeTask} dragging />}</DragOverlay>
    </DndContext>
  );
}
