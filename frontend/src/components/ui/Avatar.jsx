const SIZE_CLASSES = {
  xs: 'h-5 w-5 text-[0.65rem]',
  sm: 'h-7 w-7 text-xs',
  md: 'h-8 w-8 text-sm',
  lg: 'h-10 w-10 text-base',
};

function getInitials(name) {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export default function Avatar({ name = '', src, size = 'md', className = '' }) {
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Ảnh đại diện'}
        className={`shrink-0 rounded-full object-cover ${sizeClass} ${className}`}
      />
    );
  }

  return (
    <span
      title={name || undefined}
      aria-label={name || 'Ảnh đại diện'}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary ${sizeClass} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
