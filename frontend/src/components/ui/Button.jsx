import Spinner from './Spinner.jsx';

const VARIANT_CLASSES = {
  primary:
    'bg-primary text-white hover:bg-primary-hover focus-visible:ring-primary/40 shadow-xs',
  secondary:
    'bg-surface-muted text-ink border border-border hover:bg-primary-soft hover:text-primary focus-visible:ring-primary/30',
  ghost: 'bg-transparent text-ink hover:bg-muted/10 focus-visible:ring-primary/30',
  danger: 'bg-danger text-white hover:bg-danger/90 focus-visible:ring-danger/40 shadow-xs',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm sm:text-base',
  lg: 'px-5 py-2.5 text-base',
};

export default function Button({
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText,
  fullWidth = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Spinner size="sm" className="text-current" />}
      <span>{loading && loadingText ? loadingText : children}</span>
    </button>
  );
}
