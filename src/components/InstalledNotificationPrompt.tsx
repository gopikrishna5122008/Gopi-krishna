import { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { usePWANotifications } from '../hooks/usePWANotifications';

interface InstalledNotificationPromptProps {
  isIntroOpen: boolean;
  onVisibilityChange?: (visible: boolean) => void;
}

export default function InstalledNotificationPrompt({
  isIntroOpen,
  onVisibilityChange,
}: InstalledNotificationPromptProps) {
  const { isStandalone } = usePWAInstall();
  const { permission, isSupported, isRequesting, enableNotifications } = usePWANotifications();
  const [dismissed, setDismissed] = useState(false);

  const isVisible =
    isStandalone && isSupported && permission === 'default' && !isIntroOpen && !dismissed;

  useEffect(() => {
    onVisibilityChange?.(isVisible);
  }, [isVisible, onVisibilityChange]);

  // Only prompt when running inside the installed standalone app with permission still pending
  if (!isVisible) {
    return null;
  }

  const handleEnable = async () => {
    const result = await enableNotifications();
    if (result !== 'default') {
      setDismissed(true);
    }
  };

  return (
    <div
      role="region"
      aria-label="Enable app notifications"
      className="fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-[#12141B] px-3.5 py-2.5 shadow-2xl sm:left-auto sm:w-full"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-400">
          <Bell className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-white">Enable App Notifications</p>
          <p className="truncate text-[11px] text-zinc-400">
            Turn on alerts for new edits, reviews &amp; updates
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={handleEnable}
          disabled={isRequesting}
          className="inline-flex min-h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {isRequesting ? 'Enabling...' : 'Enable'}
        </button>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss notification prompt"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
