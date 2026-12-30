import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/auth';

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]">
      {toasts.map((t) => {
        const tone =
          t.level === 'success'
            ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-200'
            : t.level === 'error'
            ? 'border-rose-500/40 bg-rose-950/90 text-rose-200'
            : t.level === 'warning'
            ? 'border-amber-500/40 bg-amber-950/90 text-amber-200'
            : 'border-sky-500/40 bg-sky-950/90 text-sky-200';

        const Icon =
          t.level === 'success'
            ? CheckCircle2
            : t.level === 'error' || t.level === 'warning'
            ? AlertCircle
            : Info;

        return (
          <div
            key={t.id}
            className={`px-3.5 py-2.5 rounded-xl border shadow-lg backdrop-blur-md flex items-center gap-2.5 text-xs animate-toast-pop ${tone}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="flex-1">{t.text}</span>
            <button
              onClick={() => onDismiss(t.id)}
              className="opacity-70 hover:opacity-100 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
