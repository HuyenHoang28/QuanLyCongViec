import { useState } from 'react';
import { Button, Input, useToast } from '../../components/ui';
import {
  useAddChecklistItem,
  useDeleteChecklistItem,
  useUpdateChecklistItem,
} from './useTasks.js';

function ChecklistItem({ item, onToggle, onRename, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.content);

  function finishEdit() {
    setEditing(false);
    const content = draft.trim();
    if (content && content !== item.content) onRename(item, content);
    else setDraft(item.content);
  }

  return (
    <li className="group flex items-center gap-2 rounded-md px-1 py-1 hover:bg-surface-muted">
      <input
        type="checkbox"
        checked={item.is_done}
        onChange={() => onToggle(item)}
        className="h-4 w-4 shrink-0 accent-primary"
        aria-label={`Đánh dấu "${item.content}" ${item.is_done ? 'chưa xong' : 'đã xong'}`}
      />
      {editing ? (
        <input
          value={draft}
          maxLength={300}
          autoFocus
          aria-label="Sửa mục checklist"
          onChange={(event) => setDraft(event.target.value)}
          onBlur={finishEdit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
            if (event.key === 'Escape') {
              event.stopPropagation();
              setDraft(item.content);
              setEditing(false);
            }
          }}
          className="min-w-0 flex-1 rounded border border-primary bg-surface px-2 py-0.5 text-sm outline-none"
        />
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className={`min-w-0 flex-1 break-words text-left text-sm ${
            item.is_done ? 'text-muted line-through' : ''
          }`}
          title="Bấm để sửa"
        >
          {item.content}
        </button>
      )}
      <button
        type="button"
        onClick={() => onDelete(item)}
        className="rounded px-1.5 text-muted hover:bg-danger-soft hover:text-danger sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
        aria-label={`Xoá "${item.content}"`}
      >
        ×
      </button>
    </li>
  );
}

export default function ChecklistSection({ task }) {
  const addMutation = useAddChecklistItem(task.id);
  const updateMutation = useUpdateChecklistItem(task.id);
  const deleteMutation = useDeleteChecklistItem(task.id);
  const { showToast } = useToast();
  const [draft, setDraft] = useState('');

  const items = [...task.checklist].sort((a, b) => a.position - b.position);
  const doneCount = items.filter((i) => i.is_done).length;
  const percent = items.length ? Math.round((doneCount / items.length) * 100) : 0;
  const onError = (err) => showToast(err.message, { variant: 'danger' });

  function handleAdd(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;
    addMutation.mutate(content, { onSuccess: () => setDraft(''), onError });
  }

  return (
    <section aria-labelledby="checklist-title">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 id="checklist-title" className="font-semibold">
          Checklist
        </h3>
        {items.length > 0 && (
          <span className="text-xs text-muted">
            {doneCount}/{items.length} xong
          </span>
        )}
      </div>
      {items.length > 0 && (
        <div
          className="mb-3 h-1.5 overflow-hidden rounded-full bg-muted/15"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Tiến độ checklist"
        >
          <div className="h-full bg-success transition-all" style={{ width: `${percent}%` }} />
        </div>
      )}
      {items.length === 0 ? (
        <p className="text-sm text-muted">Chưa có mục nào. Chia nhỏ công việc thành các bước.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <ChecklistItem
              key={item.id}
              item={item}
              onToggle={(it) => updateMutation.mutate({ id: it.id, is_done: !it.is_done }, { onError })}
              onRename={(it, content) => updateMutation.mutate({ id: it.id, content }, { onError })}
              onDelete={(it) => deleteMutation.mutate(it.id, { onError })}
            />
          ))}
        </ul>
      )}
      <form onSubmit={handleAdd} className="mt-2 flex gap-2">
        <Input
          id="newChecklistItem"
          aria-label="Thêm mục checklist"
          placeholder="Thêm mục..."
          maxLength={300}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          containerClassName="flex-1"
          className="py-1.5 text-sm"
        />
        <Button type="submit" size="sm" variant="secondary" loading={addMutation.isPending}>
          Thêm
        </Button>
      </form>
    </section>
  );
}
