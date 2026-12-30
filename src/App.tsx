import { useCallback, useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import { IfThenDrawer } from './components/chrono/IfThenDrawer';
import { SundayReviewModal } from './components/chrono/SundayReviewModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AccountStatusModal } from './components/modals/AccountStatusModal';
import { SupportModal } from './components/modals/SupportModal';
import { ReminderBanner } from './components/reminders/ReminderBanner';
import { formatMMSS } from './components/timers/FocusTimers';
import { ToastContainer } from './components/ToastContainer';
import { AdminView } from './pages/AdminView';
import { AnalyticsView } from './pages/AnalyticsView';
import { AuthView } from './pages/AuthView';
import { ChronoHubView } from './pages/ChronoHubView';
import { DietView } from './pages/DietView';
import { HairCareView } from './pages/HairCareView';
import { ProductivityView } from './pages/ProductivityView';
import { RoutineView } from './pages/RoutineView';
import { TodayView } from './pages/TodayView';
import {
  clearUnblockedNotice,
  destroySession,
  ensureSeedUsers,
  getActiveSession,
  loadUsers,
} from './store/authService';
import { DashboardProvider } from './store/useDashboardStore';
import type { AuthUser, SessionRecord, ToastMessage } from './types/auth';
import type { RouteId } from './types/chrono';
import { cacheManager, recordErrorLog } from './utils/browserStorage';

const EYE_INTERVAL_SECONDS = 20 * 60;

function DashboardApp({
  currentUser,
  session,
  onLogout,
  onNotify,
}: {
  currentUser: AuthUser;
  session: SessionRecord;
  onLogout: () => void;
  onNotify: (level: ToastMessage['level'], text: string) => void;
}) {
  const [route, setRoute] = useState<RouteId>('today');
  const [ifThenOpen, setIfThenOpen] = useState(false);
  const [sundayReviewOpen, setSundayReviewOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [unblockedOpen, setUnblockedOpen] = useState(() => Boolean(currentUser.unblockedNotice));

  // Global 20-20-20 Eye Rule timer
  const [eyeTimerActive, setEyeTimerActive] = useState(false);
  const [eyeSecondsLeft, setEyeSecondsLeft] = useState(EYE_INTERVAL_SECONDS);
  const [eyeBreakAlert, setEyeBreakAlert] = useState(false);

  useEffect(() => {
    if (!eyeTimerActive) return;
    const id = window.setInterval(() => {
      setEyeSecondsLeft((prev) => {
        if (prev <= 1) {
          setEyeBreakAlert(true);
          return EYE_INTERVAL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [eyeTimerActive]);

  const handleToggleEyeTimer = () => {
    setEyeTimerActive((prev) => {
      if (!prev) {
        setEyeSecondsLeft(EYE_INTERVAL_SECONDS);
        setEyeBreakAlert(false);
      }
      return !prev;
    });
  };

  return (
    <Layout
      currentUser={currentUser}
      onLogout={onLogout}
      activeRoute={route}
      onNavigate={setRoute}
      onOpenIfThen={() => setIfThenOpen(true)}
      onOpenSupport={() => setSupportOpen(true)}
      eyeTimerActive={eyeTimerActive}
      eyeTimerLabel={formatMMSS(eyeSecondsLeft)}
      onToggleEyeTimer={handleToggleEyeTimer}
      onNotify={onNotify}
    >
      {eyeBreakAlert && (
        <div className="mb-4 rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <Eye className="w-4 h-4 text-sky-400 shrink-0" />
            <div>
              <span className="font-semibold text-sky-600 dark:text-sky-300">
                20-20-20 Eye Rule &amp; Posture Check:
              </span>{' '}
              Look 20 meters away for 20 seconds, relax shoulders, and sit straight.
            </div>
          </div>
          <button
            onClick={() => setEyeBreakAlert(false)}
            className="p-1 rounded hover:bg-sky-500/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <ReminderBanner onNotify={onNotify} />

      <div key={route} className="animate-page-in">
      {route === 'today' && (
        <TodayView
          onNavigate={setRoute}
          onOpenSundayReview={() => setSundayReviewOpen(true)}
          onOpenIfThen={() => setIfThenOpen(true)}
        />
      )}
      {route === 'routine' && (
        <RoutineView
          eyeTimerActive={eyeTimerActive}
          eyeTimerLabel={formatMMSS(eyeSecondsLeft)}
          onToggleEyeTimer={handleToggleEyeTimer}
        />
      )}
      {route === 'diet' && <DietView />}
      {route === 'hair' && <HairCareView />}
      {route === 'productivity' && <ProductivityView />}
      {route === 'chrono' && (
        <ChronoHubView
          onOpenSundayReview={() => setSundayReviewOpen(true)}
          onOpenIfThen={() => setIfThenOpen(true)}
        />
      )}
      {route === 'analytics' && <AnalyticsView />}
      {route === 'admin' && currentUser.role === 'admin' && (
        <AdminView
          currentUser={currentUser}
          session={session}
          onNotify={onNotify}
        />
      )}
      </div>

      <IfThenDrawer open={ifThenOpen} onClose={() => setIfThenOpen(false)} />
      <SundayReviewModal
        open={sundayReviewOpen}
        onClose={() => setSundayReviewOpen(false)}
      />
      <SupportModal
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        currentUser={currentUser}
        onNotify={onNotify}
      />
      {unblockedOpen && (
        <AccountStatusModal
          mode="unblocked"
          onClose={() => {
            clearUnblockedNotice(currentUser.id);
            setUnblockedOpen(false);
          }}
        />
      )}
    </Layout>
  );
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<SessionRecord | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((level: ToastMessage['level'], text: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, level, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const onGlobalError = (ev: ErrorEvent) => {
      recordErrorLog('error', 'window.error', ev.message || 'Unhandled error');
    };
    const onRejection = (ev: PromiseRejectionEvent) => {
      recordErrorLog('error', 'unhandledrejection', String(ev.reason));
    };
    window.addEventListener('error', onGlobalError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onGlobalError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await ensureSeedUsers();
      const existingSession = getActiveSession();
      if (existingSession) {
        const users = loadUsers();
        const found = users.find((u) => u.id === existingSession.userId);
        if (found && found.status === 'active' && active) {
          setUser(found);
          setSession(existingSession);
        } else {
          destroySession();
        }
      }
      if (active) setBooting(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleAuthenticated = (authUser: AuthUser, authSession: SessionRecord) => {
    setUser(authUser);
    setSession(authSession);
    notify('success', `Welcome back, ${authUser.name}!`);
  };

  const handleLogout = () => {
    destroySession();
    cacheManager.invalidate();
    setUser(null);
    setSession(null);
    notify('info', 'Signed out and session cookie cleared.');
  };

  if (booting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400 text-xs">
        Initializing RootHabit session...
      </div>
    );
  }

  return (
    <ErrorBoundary>
      {!user || !session ? (
        <AuthView onAuthenticated={handleAuthenticated} />
      ) : (
        <DashboardProvider userId={user.id}>
          <DashboardApp
            currentUser={user}
            session={session}
            onLogout={handleLogout}
            onNotify={notify}
          />
        </DashboardProvider>
      )}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ErrorBoundary>
  );
}
