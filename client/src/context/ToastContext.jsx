import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertCircleIcon, CheckCircleIcon, InfoIcon, XIcon } from '../components/icons.jsx';

const ToastContext = createContext(null);

let nextId = 0;

const TOAST_STYLES = {
  success: {
    icon: CheckCircleIcon,
    iconClass: 'text-emerald-600',
    ring: 'ring-emerald-200',
    bar: 'bg-emerald-500',
  },
  error: {
    icon: AlertCircleIcon,
    iconClass: 'text-red-600',
    ring: 'ring-red-200',
    bar: 'bg-red-500',
  },
  info: {
    icon: InfoIcon,
    iconClass: 'text-blue-600',
    ring: 'ring-blue-200',
    bar: 'bg-blue-500',
  },
};

function ToastViewport({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-3 px-4 sm:items-end sm:pr-6">
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const Icon = style.icon;
        return (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className={`toast-enter pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-xl bg-white p-4 shadow-lg shadow-slate-900/10 ring-1 ring-inset ${style.ring}`}
          >
            <span className={`mt-0.5 ${style.iconClass}`}>
              <Icon className="h-5 w-5" />
            </span>
            <p className="flex-1 text-sm font-medium leading-snug text-slate-800">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <XIcon className="h-4 w-4" />
            </button>
            <span className={`absolute inset-x-0 bottom-0 h-0.5 ${style.bar}`} />
          </div>
        );
      })}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (type, message, options = {}) => {
      if (!message) return null;
      const id = ++nextId;
      const duration = options.duration ?? (type === 'error' ? 6000 : 4000);

      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);

      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const value = useMemo(
    () => ({
      success: (message, options) => push('success', message, options),
      error: (message, options) => push('error', message, options),
      info: (message, options) => push('info', message, options),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
