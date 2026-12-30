import { useEffect, useState } from 'react';
import { Lock, MessageSquare, Send, X } from 'lucide-react';
import {
  loadSupportMessages,
  loadSystemSettings,
  sendSupportMessage,
} from '../../store/supportService';
import type { AuthUser, SupportCategory, SupportMessage } from '../../types/auth';

export function SupportModal({
  open,
  onClose,
  currentUser,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  currentUser: AuthUser;
  onNotify: (level: 'success' | 'error' | 'warning' | 'info', text: string) => void;
}) {
  const [category, setCategory] = useState<SupportCategory>('General');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState(() => loadSystemSettings());
  const [myMessages, setMyMessages] = useState<SupportMessage[]>([]);

  useEffect(() => {
    if (!open) return;
    setSettings(loadSystemSettings());
    const all = loadSupportMessages();
    setMyMessages(all.filter((m) => m.userId === currentUser.id));
    setError(null);
  }, [open, currentUser.id]);

  if (!open) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const liveSettings = loadSystemSettings();
    setSettings(liveSettings);
    if (!liveSettings.contactSupportEnabled) {
      setError(liveSettings.disabledMessage);
      return;
    }

    try {
      const sent = sendSupportMessage({
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        category,
        subject,
        body,
      });
      setMyMessages((prev) => [sent, ...prev]);
      setSubject('');
      setBody('');
      onNotify('success', 'Message sent to Admin inbox.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send message.';
      setError(msg);
      onNotify('error', msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl max-h-[88vh] flex flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl overflow-hidden animate-page-in">
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-500">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm">Contact / Support</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Send a message directly to the admin inbox
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!settings.contactSupportEnabled ? (
            <div className="p-5 rounded-xl border border-amber-500/35 bg-amber-500/10 text-center space-y-2">
              <div className="mx-auto w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-amber-600 dark:text-amber-300">
                Contact / Support Disabled
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                {settings.disabledMessage}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-3">
              <div className="grid sm:grid-cols-3 gap-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SupportCategory)}
                  className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
                >
                  <option value="General">General</option>
                  <option value="Bug">Bug Report</option>
                  <option value="Feature">Feature Request</option>
                  <option value="Account">Account Help</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Subject..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
                />
              </div>
              <textarea
                rows={3}
                required
                placeholder="Write your message for the admin..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
              />
              {error && (
                <p className="text-xs text-rose-500">{error}</p>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Send Message
              </button>
            </form>
          )}

          {/* Sent Messages History */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Your Messages ({myMessages.length})
            </h3>
            {myMessages.length === 0 ? (
              <p className="text-xs text-zinc-500 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-xl p-4 text-center">
                No messages sent yet.
              </p>
            ) : (
              myMessages.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800">
                        {m.category}
                      </span>
                      <span className="font-semibold">{m.subject}</span>
                    </div>
                    <span
                      className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-full ${
                        m.status === 'resolved'
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-sky-500/15 text-sky-500'
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-300">{m.body}</p>
                  {m.adminReply && (
                    <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-zinc-800 dark:text-zinc-200">
                      <div className="text-[10px] font-bold uppercase text-emerald-500 mb-0.5">
                        Admin Reply
                      </div>
                      {m.adminReply}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
