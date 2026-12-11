import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const TOAST_STYLES = {
  success: {
    container: 'border-teal-200 bg-white/95',
    iconClass: 'text-teal-600',
    Icon: CheckCircle2,
  },
  error: {
    container: 'border-rose-200 bg-white/95',
    iconClass: 'text-rose-600',
    Icon: AlertCircle,
  },
  info: {
    container: 'border-sky-200 bg-white/95',
    iconClass: 'text-sky-600',
    Icon: Info,
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const config = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const { Icon } = config;

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl backdrop-blur-md border shadow-sm transition-all duration-200 ${config.container}`}
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${config.iconClass}`} />
            <p className="text-sm text-slate-800 flex-1 leading-snug">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-slate-700 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
