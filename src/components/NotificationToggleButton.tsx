import { useState } from 'react';
import { Bell, BellOff, BellRing, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { usePWANotifications } from '../hooks/usePWANotifications';

interface NotificationToggleButtonProps {
  variant?: 'hero' | 'menu' | 'footer';
  onAfterAction?: () => void;
}

export default function NotificationToggleButton({
  variant = 'hero',
  onAfterAction,
}: NotificationToggleButtonProps) {
  const { isStandalone, isIOS, platform } = usePWAInstall();
  const {
    isSupported,
    isGranted,
    isDenied,
    isRequesting,
    enableNotifications,
    disableNotifications,
    refreshPermission,
  } = usePWANotifications();
  const [showSettingsGuide, setShowSettingsGuide] = useState(false);

  // Only show notification controls inside the installed standalone app, never on the website
  if (!isStandalone || !isSupported) {
    return null;
  }

  const handleClick = async () => {
    if (isGranted) {
      await disableNotifications();
      onAfterAction?.();
      return;
    }
    const result = await enableNotifications();
    if (result === 'granted') {
      onAfterAction?.();
      return;
    }
    if (result === 'denied') {
      setShowSettingsGuide(true);
    }
  };

  const buttonClassName =
    variant === 'menu'
      ? isGranted
        ? 'flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-300 transition-colors duration-150 hover:border-emerald-400/60 hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
        : 'flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-sm font-medium text-amber-300 transition-colors duration-150 hover:border-amber-400/60 hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
      : variant === 'footer'
        ? isGranted
          ? 'inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors duration-150 hover:border-emerald-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
          : 'inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-amber-300 transition-colors duration-150 hover:border-amber-400/50 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
        : isGranted
          ? 'inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-5 py-3 text-sm font-medium text-emerald-300 transition-colors duration-150 hover:border-emerald-400/60 hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
          : 'inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-amber-400/35 bg-amber-500/10 px-5 py-3 text-sm font-medium text-amber-300 transition-colors duration-150 hover:border-amber-400/60 hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';

  const Icon = isGranted ? BellRing : isDenied ? BellOff : Bell;
  const label = isRequesting
    ? 'Enabling...'
    : isGranted
      ? 'Notifications On'
      : 'Enable Notifications';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isRequesting}
        aria-pressed={isGranted}
        className={buttonClassName}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {showSettingsGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-notification-settings-title"
          onClick={() => setShowSettingsGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#0E0F14] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-amber-400">App Settings</p>
                <h3
                  id="app-notification-settings-title"
                  className="mt-1 font-display text-lg font-bold text-white"
                >
                  Allow Notifications in Settings
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsGuide(false)}
                aria-label="Close notification settings guide"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-zinc-400">
              Notifications were previously blocked for this app. Turn them on once in your device
              settings to enable alerts automatically:
            </p>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">1.</span>
                  <span>
                    Open <strong className="text-white">iPhone Settings</strong> and scroll to{' '}
                    <strong className="text-white">Gopi Edits</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">2.</span>
                  <span>
                    Tap <strong className="text-white">Notifications</strong> and switch{' '}
                    <strong className="text-white">Allow Notifications</strong> on.
                  </span>
                </li>
              </ol>
            ) : platform === 'android' ? (
              <ol className="mt-4 space-y-2.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">1.</span>
                  <span>
                    Long-press the <strong className="text-white">Gopi Edits</strong> app icon and
                    tap <strong className="text-white">App info</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">2.</span>
                  <span>
                    Open <strong className="text-white">Notifications</strong> and switch{' '}
                    <strong className="text-white">Allow notifications</strong> on.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">1.</span>
                  <span>
                    Open the app window menu → <strong className="text-white">App info</strong> →{' '}
                    <strong className="text-white">Site settings</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400">2.</span>
                  <span>
                    Set <strong className="text-white">Notifications</strong> to{' '}
                    <strong className="text-white">Allow</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => {
                const updated = refreshPermission();
                if (updated === 'granted') {
                  setShowSettingsGuide(false);
                  onAfterAction?.();
                } else {
                  setShowSettingsGuide(false);
                }
              }}
              className="mt-6 min-h-11 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
