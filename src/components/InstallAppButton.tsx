import { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { RootHabitLogo } from './visuals/RootHabitLogo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallAppButton({ compact = false }: { compact?: boolean }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIOS(iosDevice);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setShowIOSGuide(true);
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={
          compact
            ? 'px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-emerald-500/35 bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20 flex items-center gap-1.5 cursor-pointer whitespace-nowrap'
            : 'w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border border-emerald-500/35 bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer'
        }
        title="Install RootHabit on your phone or desktop"
      >
        {isIOS && !deferredPrompt ? (
          <Smartphone className="w-3.5 h-3.5" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        <span>{compact ? 'Install' : 'Install App'}</span>
      </button>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setShowIOSGuide(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-emerald-500/30 bg-white dark:bg-zinc-950 p-6 shadow-2xl space-y-4 animate-page-in">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <RootHabitLogo className="w-11 h-11 rounded-xl shrink-0" />
                <div>
                  <h3 className="font-bold text-sm">Install RootHabit</h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Add to your phone or desktop app deck
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
                <li className="flex items-center gap-2">
                  <span className="font-mono font-bold text-emerald-500">1.</span>
                  Tap the <Share className="w-3.5 h-3.5 inline text-sky-500" /> <strong>Share</strong> button in Safari.
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono font-bold text-emerald-500">2.</span>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono font-bold text-emerald-500">3.</span>
                  Tap <strong>Add</strong> — RootHabit appears with its icon on your home screen.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-emerald-500">1.</span>
                  <span>
                    <strong>Desktop Chrome/Edge:</strong> Click the <strong>Install</strong> icon in the address bar (top right).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-emerald-500">2.</span>
                  <span>
                    <strong>Android Chrome:</strong> Open the <strong>⋮ menu</strong> → <strong>Install app / Add to Home screen</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
