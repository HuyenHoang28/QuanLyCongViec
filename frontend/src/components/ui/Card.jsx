export default function Card({
  variant = 'default',
  padding = 'md',
  header,
  footer,
  className = '',
  children,
  ...props
}) {
  const surfaceClass =
    variant === 'glass'
      ? 'glass-effect shadow-[var(--shadow-card)]'
      : 'bg-surface border border-border shadow-[var(--shadow-card)]';

  const paddingClass =
    padding === 'none' ? '' : padding === 'sm' ? 'p-3 sm:p-4' : 'p-4 sm:p-6';

  return (
    <div
      className={`rounded-[var(--radius-card)] ${surfaceClass} ${className}`}
      {...props}
    >
      {header && (
        <div className="border-b border-border px-4 py-3 sm:px-6">{header}</div>
      )}
      <div className={paddingClass}>{children}</div>
      {footer && (
        <div className="border-t border-border bg-surface-muted/60 px-4 py-3 sm:px-6">
          {footer}
        </div>
      )}
    </div>
  );
}
