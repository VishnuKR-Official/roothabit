import { Ban, CheckCircle2, Lock, X } from 'lucide-react';
import { loadSystemSettings } from '../../store/supportService';

export function AccountStatusModal({
  mode,
  reason,
  blockedAt,
  onClose,
}: {
  mode: 'blocked' | 'unblocked';
  reason?: string;
  blockedAt?: string | null;
  onClose: () => void;
}) {
  const settings = loadSystemSettings();

  if (mode === 'blocked') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-rose-500/40 bg-zinc-950 text-zinc-100 p-6 shadow-2xl space-y-4 animate-page-in">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                <Ban className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-base text-rose-300">Account Blocked</h2>
                <p className="text-xs text-zinc-400">
                  Access has been restricted by the administrator.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-zinc-900 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 space-y-1 text-xs">
            <div className="font-semibold text-rose-200">Reason from Admin:</div>
            <p className="text-zinc-200">
              {reason || 'Your account has been blocked by an administrator.'}
            </p>
            {blockedAt && (
              <p className="text-[11px] text-zinc-400 pt-1">
                Blocked on: {new Date(blockedAt).toLocaleString()}
              </p>
            )}
          </div>

          {!settings.contactSupportEnabled ? (
            <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-400 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{settings.disabledMessage}</span>
            </div>
          ) : (
            <p className="text-xs text-zinc-400">
              If you believe this was a mistake, please reach out to your administrator to request an unblock.
            </p>
          )}

          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
          >
            Understood
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-emerald-500/40 bg-zinc-950 text-zinc-100 p-6 shadow-2xl space-y-4 animate-page-in">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base text-emerald-300">Account Unblocked</h2>
              <p className="text-xs text-zinc-400">
                Your access has been restored by the administrator.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-zinc-900 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-zinc-300">
          Welcome back! You can now continue tracking your daily routines, diet, hair care, and analytics normally.
        </p>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
        >
          Continue to Dashboard
        </button>
      </div>
    </div>
  );
}
