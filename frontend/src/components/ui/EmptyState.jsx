export default function EmptyState({
  icon,
  title = 'Chưa có dữ liệu',
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-border bg-surface px-6 py-10 text-center ${className}`}
    >
      {icon ? (
        <div className="mb-3 text-muted" aria-hidden="true">
          {icon}
        </div>
      ) : (
        <div
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-subtle text-primary"
          aria-hidden="true"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              d="M20 13V7a2 2 0 00-2-2H6a2 2 0 00-2 2v6m16 0v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4m16 0h-4.586a1 1 0 00-.707.293l-1.414 1.414a1 1 0 01-.707.293h-1.172a1 1 0 01-.707-.293L9.293 13.293A1 1 0 008.586 13H4"
            />
          </svg>
        </div>
      )}
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
