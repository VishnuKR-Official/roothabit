import { useState } from 'react';
import {
  Activity,
  Ban,
  CheckCircle2,
  Cookie,
  Database,
  Inbox,
  Lock,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
  Unlock,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  blockUserAccount,
  deleteUserAccount,
  loadUsers,
  registerUser,
  unblockUserAccount,
  updateUserRole,
} from '../store/authService';
import { localStorageAdapter } from '../store/storage';
import {
  deleteSupportMessage,
  loadSupportMessages,
  loadSystemSettings,
  replyToSupportMessage,
  toggleContactSupport,
  updateSupportMessageStatus,
} from '../store/supportService';
import { useDashboard } from '../store/useDashboardStore';
import type { AuthUser, SessionRecord, SupportMessage, UserRole } from '../types/auth';
import {
  cacheManager,
  clearErrorLogs,
  getCookie,
  loadErrorLogs,
  SESSION_COOKIE_NAME,
} from '../utils/browserStorage';
import { calculateDailyConsistency, getLocalDateISO } from '../utils/metrics';

export function AdminView({
  currentUser,
  session,
  onNotify,
}: {
  currentUser: AuthUser;
  session: SessionRecord;
  onNotify: (level: 'success' | 'error' | 'warning' | 'info', text: string) => void;
}) {
  const { clearUserCache } = useDashboard();
  const [tab, setTab] = useState<'users' | 'inbox' | 'system'>('users');
  const [users, setUsers] = useState<AuthUser[]>(() => loadUsers());
  const [search, setSearch] = useState('');
  const [errorLogs, setErrorLogs] = useState(() => loadErrorLogs());
  const [cacheStats, setCacheStats] = useState(() => cacheManager.stats());

  // Block modal state
  const [blockingUser, setBlockingUser] = useState<AuthUser | null>(null);
  const [blockReason, setBlockReason] = useState('');

  // Support / Inbox state
  const [settings, setSettings] = useState(() => loadSystemSettings());
  const [messages, setMessages] = useState<SupportMessage[]>(() => loadSupportMessages());
  const [inboxFilter, setInboxFilter] = useState<'all' | 'unread' | 'resolved'>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // New user form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('user');

  const refreshUsers = () => setUsers(loadUsers());
  const refreshSystem = () => {
    setErrorLogs(loadErrorLogs());
    setCacheStats(cacheManager.stats());
  };
  const refreshInbox = () => {
    setMessages(loadSupportMessages());
    setSettings(loadSystemSettings());
  };

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerUser(newName, newEmail, newPassword, newRole);
      refreshUsers();
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('user');
      onNotify('success', 'User account created.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to create user.');
    }
  };

  const handleRoleToggle = (u: AuthUser) => {
    if (u.id === currentUser.id) {
      onNotify('warning', 'You cannot demote your own active admin account.');
      return;
    }
    const nextRole: UserRole = u.role === 'admin' ? 'user' : 'admin';
    setUsers(updateUserRole(u.id, nextRole));
    onNotify('success', `${u.name} role updated to ${nextRole}.`);
  };

  const confirmBlockUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockingUser) return;
    setUsers(blockUserAccount(blockingUser.id, blockReason));
    onNotify('warning', `${blockingUser.name} has been blocked. They will see a modal explaining why.`);
    setBlockingUser(null);
    setBlockReason('');
  };

  const handleUnblockUser = (u: AuthUser) => {
    setUsers(unblockUserAccount(u.id));
    onNotify('success', `${u.name} has been unblocked. They will see an unblock modal on login.`);
  };

  const handleDeleteUser = (u: AuthUser) => {
    if (u.id === currentUser.id) {
      onNotify('warning', 'You cannot delete your own active account.');
      return;
    }
    setUsers(deleteUserAccount(u.id));
    onNotify('success', `Deleted user ${u.email}.`);
  };

  const handleToggleSupport = () => {
    const next = toggleContactSupport(!settings.contactSupportEnabled);
    setSettings(next);
    onNotify(
      next.contactSupportEnabled ? 'success' : 'warning',
      next.contactSupportEnabled
        ? 'Contact / Support enabled for all users.'
        : 'Contact / Support disabled by Admin.'
    );
  };

  const handleReply = (messageId: string) => {
    const text = (replyDrafts[messageId] ?? '').trim();
    if (!text) return;
    setMessages(replyToSupportMessage(messageId, text));
    setReplyDrafts((prev) => ({ ...prev, [messageId]: '' }));
    onNotify('success', 'Reply sent and ticket marked resolved.');
  };

  const handleClearCache = () => {
    cacheManager.invalidate();
    clearUserCache();
    refreshSystem();
    onNotify('success', 'In-memory cache cleared and refreshed.');
  };

  const handleClearLogs = () => {
    clearErrorLogs();
    refreshSystem();
    onNotify('info', 'Error logs cleared.');
  };

  const todayISO = getLocalDateISO();
  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );
  const filteredMessages = messages.filter((m) =>
    inboxFilter === 'all' ? true : m.status === inboxFilter
  );
  const cookieValue = getCookie(SESSION_COOKIE_NAME);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-violet-500" />
            Admin Console &amp; Support Inbox
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Manage users, block/unblock access, reply to support messages, and monitor system health.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <button
            onClick={() => setTab('users')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              tab === 'users' ? 'bg-violet-600 text-white' : 'text-zinc-500'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Users ({users.length})
          </button>
          <button
            onClick={() => {
              setTab('inbox');
              refreshInbox();
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              tab === 'inbox' ? 'bg-violet-600 text-white' : 'text-zinc-500'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            Inbox
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => {
              setTab('system');
              refreshSystem();
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              tab === 'system' ? 'bg-violet-600 text-white' : 'text-zinc-500'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            System
          </button>
        </div>
      </div>

      {/* USERS TAB */}
      {tab === 'users' && (
        <div className="space-y-4">
          <form
            onSubmit={handleCreateUser}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-3"
          >
            <h3 className="text-xs font-semibold flex items-center gap-1.5">
              <UserPlus className="w-4 h-4 text-emerald-500" />
              Create New User Account
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2">
              <input
                type="text"
                required
                placeholder="Full name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
              <button
                type="submit"
                className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                Add User
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden">
            <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
              <input
                type="search"
                placeholder="Search users by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full max-w-xs px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
              />
              <span className="text-[11px] text-zinc-500">
                {filteredUsers.length} account(s)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-900 text-[11px] text-zinc-500 uppercase">
                  <tr>
                    <th className="px-4 py-2.5">User</th>
                    <th className="px-4 py-2.5">Role</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Today %</th>
                    <th className="px-4 py-2.5">Last Login</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  {filteredUsers.map((u) => {
                    const userState = localStorageAdapter.load(u.id);
                    const todayC = calculateDailyConsistency(
                      userState.dailyLogs[todayISO],
                      userState.routineItems.length,
                      userState.worstDayChecklist.length
                    );
                    const isSelf = u.id === currentUser.id;
                    const isBlocked = u.status === 'blocked';
                    return (
                      <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                        <td className="px-4 py-3">
                          <div className="font-semibold">
                            {u.name} {isSelf && <span className="text-[10px] text-emerald-500">(You)</span>}
                          </div>
                          <div className="text-[11px] text-zinc-500">{u.email}</div>
                          {isBlocked && u.blockReason && (
                            <div className="text-[10px] text-rose-400 mt-0.5">
                              Reason: {u.blockReason}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleRoleToggle(u)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border cursor-pointer ${
                              u.role === 'admin'
                                ? 'bg-violet-500/15 text-violet-400 border-violet-500/30'
                                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700'
                            }`}
                          >
                            {u.role}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${
                              u.status === 'active'
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono">{todayC.percent}%</td>
                        <td className="px-4 py-3 text-[11px] text-zinc-500">
                          {u.lastLoginAt
                            ? new Date(u.lastLoginAt).toLocaleString()
                            : 'Never'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {isBlocked ? (
                              <button
                                onClick={() => handleUnblockUser(u)}
                                disabled={isSelf}
                                className="px-2 py-1 rounded-md text-[11px] font-semibold border border-emerald-500/30 bg-emerald-500/12 text-emerald-500 hover:bg-emerald-500/20 flex items-center gap-1 cursor-pointer disabled:opacity-30"
                              >
                                <Unlock className="w-3 h-3" />
                                Unblock
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  if (isSelf) {
                                    onNotify('warning', 'You cannot block your own active admin account.');
                                    return;
                                  }
                                  setBlockingUser(u);
                                  setBlockReason('');
                                }}
                                disabled={isSelf}
                                className="px-2 py-1 rounded-md text-[11px] font-semibold border border-rose-500/30 bg-rose-500/12 text-rose-400 hover:bg-rose-500/20 flex items-center gap-1 cursor-pointer disabled:opacity-30"
                              >
                                <Ban className="w-3 h-3" />
                                Block
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteUser(u)}
                              disabled={isSelf}
                              className="p-1.5 rounded-md text-zinc-400 hover:text-rose-500 disabled:opacity-30 cursor-pointer"
                              title="Delete user"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* INBOX TAB */}
      {tab === 'inbox' && (
        <div className="space-y-4">
          {/* Enable / Disable Contact Support Lock */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-lg border ${
                  settings.contactSupportEnabled
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500'
                    : 'bg-amber-500/15 border-amber-500/30 text-amber-500'
                }`}
              >
                {settings.contactSupportEnabled ? (
                  <Unlock className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold">
                  Customer Contact / Support Option
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {settings.contactSupportEnabled
                    ? 'Enabled — customers can send messages directly to your inbox.'
                    : 'Disabled — users see "Contact / Support option is currently disabled by admin."'}
                </p>
              </div>
            </div>
            <button
              onClick={handleToggleSupport}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                settings.contactSupportEnabled
                  ? 'bg-amber-500/15 text-amber-500 border-amber-500/30 hover:bg-amber-500/25'
                  : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-500'
              }`}
            >
              {settings.contactSupportEnabled ? 'Disable Support' : 'Enable Support'}
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5">
            {(['all', 'unread', 'resolved'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setInboxFilter(f)}
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize border cursor-pointer ${
                  inboxFilter === f
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Message List */}
          {filteredMessages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 p-8 text-center text-xs text-zinc-500">
              No messages in this inbox view yet.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm">{msg.subject}</span>
                        <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-semibold">
                          {msg.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            msg.status === 'resolved'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : msg.status === 'unread'
                              ? 'bg-rose-500/15 text-rose-400'
                              : 'bg-sky-500/15 text-sky-500'
                          }`}
                        >
                          {msg.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        From <strong>{msg.userName}</strong> ({msg.userEmail}) ·{' '}
                        {new Date(msg.createdAt).toLocaleString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {msg.status !== 'resolved' && (
                        <button
                          onClick={() => {
                            setMessages(updateSupportMessageStatus(msg.id, 'resolved'));
                            onNotify('info', 'Marked message resolved.');
                          }}
                          className="p-1.5 rounded-md border border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10 cursor-pointer"
                          title="Mark resolved"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setMessages(deleteSupportMessage(msg.id));
                          onNotify('info', 'Message deleted.');
                        }}
                        className="p-1.5 rounded-md text-zinc-400 hover:text-rose-500 cursor-pointer"
                        title="Delete message"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-zinc-700 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-950 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800">
                    {msg.body}
                  </p>

                  {msg.adminReply && (
                    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25">
                      <div className="text-[10px] font-bold uppercase text-emerald-500 mb-0.5">
                        Your Reply
                      </div>
                      {msg.adminReply}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Write a reply to this user..."
                      value={replyDrafts[msg.id] ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [msg.id]: e.target.value,
                        }))
                      }
                      className="flex-1 px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
                    />
                    <button
                      onClick={() => handleReply(msg.id)}
                      className="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Reply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SYSTEM TAB */}
      {tab === 'system' && (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 font-semibold">
                <Cookie className="w-4 h-4 text-amber-500" />
                Active Session &amp; Cookie
              </div>
              <div className="space-y-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-950 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 break-all">
                <div>User: {currentUser.email} ({session.role})</div>
                <div>Remember Me: {session.rememberMe ? '7 days' : '4 hours'}</div>
                <div>Expires: {new Date(session.expiresAt).toLocaleString()}</div>
                <div>Cookie Token: {cookieValue ? `${cookieValue.slice(0, 18)}...` : 'Not set'}</div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold">
                  <Database className="w-4 h-4 text-sky-500" />
                  Cache &amp; Storage Stats
                </div>
                <button
                  onClick={handleClearCache}
                  className="px-2.5 py-1 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-500 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  Clear Cache
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <div className="text-[10px] text-zinc-500">Memory Keys</div>
                  <div className="text-base font-bold font-mono">{cacheStats.memoryEntries}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <div className="text-[10px] text-zinc-500">Storage Keys</div>
                  <div className="text-base font-bold font-mono">{cacheStats.localStorageKeys}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <div className="text-[10px] text-zinc-500">Size</div>
                  <div className="text-base font-bold font-mono">
                    {(cacheStats.localStorageBytes / 1024).toFixed(1)} KB
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden">
            <div className="px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Error &amp; Audit Log ({errorLogs.length})</h3>
              <button
                onClick={handleClearLogs}
                className="text-xs text-rose-500 hover:underline cursor-pointer"
              >
                Clear Logs
              </button>
            </div>
            {errorLogs.length === 0 ? (
              <div className="p-6 text-center text-xs text-zinc-500">
                No runtime errors or auth warnings recorded.
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {errorLogs.map((log) => (
                  <div key={log.id} className="px-5 py-2.5 text-xs flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            log.level === 'error'
                              ? 'bg-rose-500/15 text-rose-400'
                              : log.level === 'warning'
                              ? 'bg-amber-500/15 text-amber-400'
                              : 'bg-sky-500/15 text-sky-400'
                          }`}
                        >
                          {log.level}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-500">{log.source}</span>
                      </div>
                      <p className="text-zinc-700 dark:text-zinc-300 break-words">{log.message}</p>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Block User Confirmation Modal */}
      {blockingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setBlockingUser(null)}
          />
          <form
            onSubmit={confirmBlockUser}
            className="relative z-10 w-full max-w-md rounded-2xl border border-rose-500/40 bg-white dark:bg-zinc-950 p-6 shadow-2xl space-y-4 animate-page-in"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-rose-500 flex items-center gap-2">
                <Ban className="w-4 h-4" />
                Block {blockingUser.name}?
              </h3>
              <button
                type="button"
                onClick={() => setBlockingUser(null)}
                className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              This user will see an <strong>Account Blocked</strong> modal with the reason below when trying to access the app.
            </p>
            <textarea
              rows={3}
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Optional reason shown to the user (e.g. Policy violation, temporary hold)..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBlockingUser(null)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
              >
                Confirm Block
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
