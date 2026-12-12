import { useState } from 'react';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'hero' | 'menu' | 'footer';
  onAfterAction?: () => void;
}

export default function PWAInstallButton({
  variant = 'hero',
  onAfterAction,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, platform, isInAppBrowser, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Only hide the install button when already launched as an installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        onAfterAction?.();
      }
      return;
    }
    setShowGuide(true);
  };

  const buttonClassName =
    variant === 'menu'
      ? 'flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-sm font-medium text-amber-300 transition-colors duration-150 hover:border-amber-400/60 hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
      : variant === 'footer'
        ? 'inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-amber-300 transition-colors duration-150 hover:border-amber-400/50 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
        : 'inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-amber-400/35 bg-amber-500/10 px-5 py-3 text-sm font-medium text-amber-300 transition-colors duration-150 hover:border-amber-400/60 hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';

  return (
    <>
      <button type="button" onClick={handleInstallClick} className={buttonClassName}>
        {isIOS && !isInstallable ? (
          <>
            <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Install App</span>
          </>
        ) : (
          <>
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Install App</span>
          </>
        )}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#0E0F14] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-amber-400">Install App</p>
                <h3
                  id="pwa-install-guide-title"
                  className="mt-1 font-display text-lg font-bold text-white"
                >
                  {isIOS
                    ? 'Install on iPhone / iPad'
                    : platform === 'android'
                      ? 'Install on Android'
                      : 'Install on Your Device'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close installation guide"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isInAppBrowser && (
              <p className="mt-3 rounded-lg border border-amber-400/25 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
                You are viewing inside an in-app browser (like WhatsApp or Instagram). Open this
                page in <strong>Chrome</strong> or <strong>Safari</strong> first to install.
              </p>
            )}

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">1.</span>
                  <span>
                    Open this site in <strong>Safari</strong> and tap the{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-white">
                      <Share className="inline h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                      Share
                    </span>{' '}
                    button in the toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">2.</span>
                  <span>
                    Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">3.</span>
                  <span>
                    Tap <strong className="text-white">Add</strong> to launch full-screen from your
                    home screen.
                  </span>
                </li>
              </ol>
            ) : platform === 'android' ? (
              <ol className="mt-4 space-y-3 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">1.</span>
                  <span>
                    Make sure the page is open in <strong>Google Chrome</strong> (not inside
                    WhatsApp/Instagram preview).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">2.</span>
                  <span>
                    Tap the{' '}
                    <span className="inline-flex items-center gap-0.5 font-semibold text-white">
                      <MoreVertical className="inline h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                      menu
                    </span>{' '}
                    in the top-right corner.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">3.</span>
                  <span>
                    Tap <strong className="text-white">Install app</strong> or{' '}
                    <strong className="text-white">Add to Home screen</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-3 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">1.</span>
                  <span>
                    Open this page in <strong>Chrome</strong> or <strong>Edge</strong> (or{' '}
                    <strong>Safari</strong> on Mac).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">2.</span>
                  <span>
                    Click the <strong className="text-white">Install</strong> icon in the right side
                    of the address bar, or open the browser menu →{' '}
                    <strong className="text-white">Install app</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => {
                setShowGuide(false);
                onAfterAction?.();
              }}
              className="mt-6 min-h-11 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
