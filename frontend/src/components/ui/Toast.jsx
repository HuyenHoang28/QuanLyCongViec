import { createContext, useCallback, useContext, useState } from 'react';

const VARIANT_CLASSES = {
  info: 'border-info/30 bg-surface text-ink',
  success: 'border-success/30 bg-surface text-ink',
  warning: 'border-warning/30 bg-surface text-ink',
  danger: 'border-danger/30 bg-surface text-ink',
};

const INDICATOR_CLASSES = {
  info: 'bg-info',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
};

export function Toast({ message, variant = 'info', onClose }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-[var(--radius-card)] border p-3.5 shadow-[var(--shadow-card)] ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.info
      }`}
    >
      <span
        className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
          INDICATOR_CLASSES[variant] || INDICATOR_CLASSES.info
        }`}
        aria-hidden="true"
      />
      <p className="flex-1 text-sm leading-snug">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông báo"
          className="rounded p-0.5 text-muted hover:bg-muted/10 hover:text-ink"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const dismiss = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, { variant = 'info', duration = 3500 } = {}) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setItems((prev) => [...prev, { id, message, variant }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ showToast, dismiss }}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 left-4 z-50 flex flex-col items-end gap-2 sm:left-auto">
        {items.map((item) => (
          <Toast
            key={item.id}
            message={item.message}
            variant={item.variant}
            onClose={() => dismiss(item.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast phải được dùng bên trong ToastProvider');
  }
  return ctx;
}

export default Toast;
