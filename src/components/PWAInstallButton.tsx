import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 transition-colors flex items-center gap-2 whitespace-nowrap ${
          compact ? 'px-3 py-1.5 text-xs font-medium' : 'px-4 py-3 text-sm font-medium'
        }`}
      >
        <Download className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  // Fallback guide for iOS Safari or browsers before prompt availability
  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors flex items-center gap-2 whitespace-nowrap ${
          compact ? 'px-3 py-1.5 text-xs font-medium' : 'px-4 py-3 text-sm font-medium'
        }`}
      >
        <Smartphone className="w-4 h-4 text-zinc-400 shrink-0" />
        <span>{isIOS ? 'Install on iOS' : 'Offline App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-sm rounded-xl bg-zinc-950 border border-zinc-800 p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h3 id="pwa-guide-title" className="font-display text-lg font-bold text-white">
                Install LarpTag for Offline Use
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-sm text-zinc-300 space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Tap the <strong className="text-white">Share</strong> button in Safari&apos;s toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
                </li>
              </ol>
            ) : (
              <p className="text-sm text-zinc-300 leading-relaxed">
                Open your browser&apos;s address-bar install icon or menu and choose{' '}
                <strong className="text-white">Install LarpTag</strong> to run the studio
                standalone and save drafts offline.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2 text-xs font-semibold rounded-lg bg-white text-zinc-950 hover:bg-zinc-200"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-lg bg-amber-500 text-zinc-950 px-3.5 py-2 text-xs font-semibold shadow-lg">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode — Drafts save locally until reconnected</span>
    </div>
  );
}
