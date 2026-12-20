const VARIANT_CLASSES = {
  neutral: 'bg-surface-muted text-muted border border-border',
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
};

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs sm:text-sm',
};

export default function Badge({
  variant = 'neutral',
  size = 'sm',
  className = '',
  children,
  ...props
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium whitespace-nowrap ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.sm} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
