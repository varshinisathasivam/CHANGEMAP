import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/utils/cn';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0" />,
          error: <AlertCircle className="h-5 w-5 text-[#EF4444] shrink-0" />,
          warning: <AlertTriangle className="h-5 w-5 text-[#F59E0B] shrink-0" />,
          info: <Info className="h-5 w-5 text-primary-600 shrink-0" />,
        };
        const borderMap = {
          success: 'border-emerald-200/80 dark:border-emerald-800/70',
          error: 'border-red-200/80 dark:border-red-800/70',
          warning: 'border-amber-200/80 dark:border-amber-800/70',
          info: 'border-primary-200/80 dark:border-primary-800/70',
        };
        return (
          <div
            key={toast.id}
            className={cn(
              'animate-modal-in pointer-events-auto flex items-start gap-3 rounded-2xl border bg-white/95 backdrop-blur-xl p-4 shadow-float dark:bg-slate-900/95',
              borderMap[toast.variant]
            )}
          >
            {iconMap[toast.variant]}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#17172B] dark:text-white">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#77778E] dark:text-slate-400">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
