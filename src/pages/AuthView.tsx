import { useState } from 'react';
import { Eye, EyeOff, Lock, LogIn, UserPlus } from 'lucide-react';
import { InstallAppButton } from '../components/InstallAppButton';
import { AccountStatusModal } from '../components/modals/AccountStatusModal';
import { ChronoHeroArt } from '../components/visuals/VisualBanners';
import { RootHabitLogo } from '../components/visuals/RootHabitLogo';
import { loginUser, registerUser } from '../store/authService';
import type { AuthUser, SessionRecord } from '../types/auth';

export function AuthView({
  onAuthenticated,
}: {
  onAuthenticated: (user: AuthUser, session: SessionRecord) => void;
}) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [blockedReason, setBlockedReason] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'signup') {
        await registerUser(name, email, password, 'user');
      }
      const { user, session } = await loginUser(email, password, rememberMe);
      onAuthenticated(user, session);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      if (msg.startsWith('ACCOUNT_BLOCKED::')) {
        setBlockedReason(msg.replace('ACCOUNT_BLOCKED::', ''));
        setError(null);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4 overflow-hidden">
      <div className="absolute inset-0 opacity-75">
        <ChronoHeroArt className="w-full h-full" />
      </div>
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-700/60 bg-zinc-900/75 backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-6 animate-page-in">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <RootHabitLogo className="w-11 h-11 rounded-xl shadow-lg shadow-emerald-500/20 shrink-0" />
            <div>
              <h1 className="text-lg font-bold tracking-tight">RootHabit</h1>
              <p className="text-xs text-zinc-400">
                Connect goals to daily habits — stick naturally without forcing
              </p>
            </div>
          </div>
          <InstallAppButton compact />
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-zinc-950 border border-zinc-800">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setShowPassword(false);
              setError(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              mode === 'login'
                ? 'bg-emerald-600 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setShowPassword(false);
              setError(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              mode === 'signup'
                ? 'bg-emerald-600 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-zinc-800 bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-zinc-800 bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={mode === 'signup' ? 6 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'Min 6 characters' : 'Enter password'}
                className="w-full px-3 py-2.5 pr-10 text-sm rounded-lg border border-zinc-800 bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 transition-colors cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="accent-emerald-500"
            />
            Keep session cookie active for 7 days (otherwise 4 hours)
          </label>

          {error && (
            <div className="p-3 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Lock className="w-4 h-4" />
            {loading
              ? 'Authenticating...'
              : mode === 'login'
              ? 'Sign In'
              : 'Create Account & Sign In'}
          </button>
        </form>

        <p className="text-[11px] text-center text-zinc-500">
          Salted SHA-256 hashing · Cookie session token · Per-user isolated cache &amp; storage
        </p>
      </div>

      {blockedReason !== null && (
        <AccountStatusModal
          mode="blocked"
          reason={blockedReason}
          onClose={() => setBlockedReason(null)}
        />
      )}
    </div>
  );
}
