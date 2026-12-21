export function LoadingState({ label = 'Đang tải dữ liệu...' }) {
  return (
    <div className="rounded-xl border border-muted/20 bg-white p-8 text-center text-muted" role="status">
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-xl border border-danger/20 bg-white p-8 text-center" role="alert">
      <p className="text-danger">{message || 'Không tải được dữ liệu'}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-md border border-muted/40 px-4 py-2 text-sm hover:bg-muted/10"
        >
          Thử lại
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message }) {
  return (
    <div className="rounded-xl border border-dashed border-muted/40 bg-white p-8 text-center text-muted">
      {message}
    </div>
  );
}
