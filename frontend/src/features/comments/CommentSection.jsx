import { useState } from 'react';
import { Avatar, Button, ErrorState, Textarea, useToast } from '../../components/ui';
import { useCurrentUser } from '../auth/useAuth.js';
import {
  useComments,
  useCreateComment,
  useDeleteComment,
  useUpdateComment,
} from './useComments.js';

const MAX_LENGTH = 5000;

function formatTime(iso) {
  return new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function CommentItem({ comment, taskId, canEdit, canDelete }) {
  const updateMutation = useUpdateComment(taskId);
  const deleteMutation = useDeleteComment(taskId);
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.content);
  // Lúc tạo, created_at và updated_at lệch nhau vài micro giây: chỉ coi là "đã sửa" khi cách nhau > 1 giây.
  const edited = new Date(comment.updated_at) - new Date(comment.created_at) > 1000;

  function save() {
    const content = draft.trim();
    if (!content) return;
    updateMutation.mutate(
      { id: comment.id, content },
      {
        onSuccess: () => setEditing(false),
        onError: (err) => showToast(err.message, { variant: 'danger' }),
      },
    );
  }

  function remove() {
    if (!window.confirm('Xoá bình luận này?')) return;
    deleteMutation.mutate(comment.id, {
      onError: (err) => showToast(err.message, { variant: 'danger' }),
    });
  }

  return (
    <li className="flex gap-3">
      <Avatar name={comment.author.full_name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-semibold">{comment.author.full_name}</span>{' '}
          <span className="text-xs text-muted">
            {formatTime(comment.created_at)}
            {edited && ' · đã sửa'}
          </span>
        </p>
        {editing ? (
          <div className="mt-1 space-y-2">
            <Textarea
              id={`comment-edit-${comment.id}`}
              aria-label="Sửa bình luận"
              rows={3}
              maxLength={MAX_LENGTH}
              value={draft}
              autoFocus
              onChange={(event) => setDraft(event.target.value)}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={save} loading={updateMutation.isPending}>
                Lưu
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setDraft(comment.content);
                  setEditing(false);
                }}
              >
                Huỷ
              </Button>
            </div>
          </div>
        ) : (
          <p className="mt-0.5 whitespace-pre-line break-words text-sm">{comment.content}</p>
        )}
        {!editing && (canEdit || canDelete) && (
          <div className="mt-1 flex gap-3 text-xs">
            {canEdit && (
              <button
                type="button"
                className="font-medium text-muted hover:text-primary"
                onClick={() => setEditing(true)}
              >
                Sửa
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                className="font-medium text-muted hover:text-danger disabled:opacity-60"
                onClick={remove}
                disabled={deleteMutation.isPending}
              >
                Xoá
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

// isProjectOwner: owner được xoá bình luận của người khác (xem docs/permissions.md).
export default function CommentSection({ taskId, isProjectOwner }) {
  const { data: me } = useCurrentUser();
  const { data: comments, isPending, isError, error, refetch } = useComments(taskId);
  const createMutation = useCreateComment(taskId);
  const [draft, setDraft] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;
    createMutation.mutate(content, { onSuccess: () => setDraft('') });
  }

  let list;
  if (isPending) {
    list = (
      <div className="space-y-3" role="status" aria-label="Đang tải bình luận">
        {[0, 1].map((i) => (
          <div key={i} className="h-10 animate-pulse rounded bg-muted/15" />
        ))}
      </div>
    );
  } else if (isError) {
    list = <ErrorState message={error.message} onRetry={() => refetch()} />;
  } else if (comments.length === 0) {
    list = <p className="text-sm text-muted">Chưa có bình luận nào.</p>;
  } else {
    list = (
      <ul className="space-y-4">
        {comments.map((comment) => {
          const mine = comment.author.id === me?.id;
          return (
            <CommentItem
              key={comment.id}
              comment={comment}
              taskId={taskId}
              canEdit={mine}
              canDelete={mine || isProjectOwner}
            />
          );
        })}
      </ul>
    );
  }

  return (
    <section aria-labelledby="comments-title">
      <h3 id="comments-title" className="mb-3 font-semibold">
        Bình luận{comments?.length ? ` (${comments.length})` : ''}
      </h3>
      {list}
      <form onSubmit={handleSubmit} className="mt-4 space-y-2">
        {createMutation.isError && (
          <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
            {createMutation.error.message}
          </p>
        )}
        <Textarea
          id="newComment"
          aria-label="Viết bình luận"
          placeholder="Viết bình luận... (Ctrl + Enter để gửi)"
          rows={2}
          maxLength={MAX_LENGTH}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) handleSubmit(event);
          }}
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            loading={createMutation.isPending}
            disabled={!draft.trim()}
          >
            Gửi
          </Button>
        </div>
      </form>
    </section>
  );
}
