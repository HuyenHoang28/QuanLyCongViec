const SIZE_CLASSES = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-2',
  lg: 'h-12 w-12 border-[3px]',
};

export default function Spinner({
  size = 'md',
  label,
  centered = false,
  className = '',
}) {
  const circle = (
    <span
      role="status"
      aria-label={label || 'Đang tải'}
      className={`inline-block animate-spin rounded-full border-current border-t-transparent text-primary ${
        SIZE_CLASSES[size] || SIZE_CLASSES.md
      } ${className}`}
    />
  );

  if (!centered && !label) {
    return circle;
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 ${
        centered ? 'py-10 text-center' : ''
      }`}
    >
      {circle}
      {label && <p className="text-sm text-muted">{label}</p>}
    </div>
  );
}
