import { useEffect } from 'react';

// Modal tạm cho feature dự án. Thay bằng Modal của components/ui khi UI kit của Quân vào main.
export default function TempModal({ open, title, onClose, children }) {
  useEffect(() => {
    if (!open) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="temp-modal-title"
        className="relative w-full max-w-md rounded-t-xl bg-white p-5 shadow-lg sm:rounded-xl"
      >
        <h2 id="temp-modal-title" className="mb-4 text-lg font-bold">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}

// Nút tạm, cùng lý do như trên. variant: primary | secondary | danger.
const BUTTON_STYLES = {
  primary: 'bg-primary text-white hover:bg-primary/90',
  secondary: 'border border-muted/40 hover:bg-muted/10',
  danger: 'bg-danger text-white hover:bg-danger/90',
};

export function TempButton({ variant = 'primary', className = '', ...props }) {
  return (
    <button
      type="button"
      className={`rounded-md px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${BUTTON_STYLES[variant]} ${className}`}
      {...props}
    />
  );
}
