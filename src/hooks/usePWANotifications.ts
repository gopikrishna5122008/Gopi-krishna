import { useEffect, useState } from 'react';

export type AppNotificationPermission = NotificationPermission | 'unsupported';

const NOTIFICATION_PREF_KEY = 'gk_app_notifications_enabled';
const UPDATE_STATE_CACHE = 'gopi-edits-update-state';
const UPDATE_STATE_KEY = '/_update_state.json';
const PERIODIC_SYNC_TAG = 'gopi-edits-updates';

let sharedPermission: AppNotificationPermission = 'unsupported';
let sharedRequesting = false;
let initialized = false;
const listeners = new Set<() => void>();

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function getCurrentPermission(): AppNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function notifyAll() {
  listeners.forEach((cb) => cb());
}

async function seedBaselineDirectly() {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const res = await fetch(`/updates.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const manifest = (await res.json()) as {
      update?: { id?: string };
      portfolio?: Array<{ id: string }>;
    };
    const cache = await caches.open(UPDATE_STATE_CACHE);
    const state = {
      seenUpdateId: manifest.update?.id || '',
      seenPortfolioIds: Array.isArray(manifest.portfolio)
        ? manifest.portfolio.map((item) => item.id)
        : [],
      updatedAt: Date.now(),
    };
    await cache.put(
      UPDATE_STATE_KEY,
      new Response(JSON.stringify(state), {
        headers: { 'Content-Type': 'application/json' },
      })
    );
  } catch {
    // Ignore offline errors when seeding baseline
  }
}

async function registerPeriodicUpdateSync() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.ready;
    const regWithSync = registration as ServiceWorkerRegistration & {
      periodicSync?: {
        register: (tag: string, options: { minInterval: number }) => Promise<void>;
      };
    };
    if (regWithSync.periodicSync && typeof regWithSync.periodicSync.register === 'function') {
      await regWithSync.periodicSync.register(PERIODIC_SYNC_TAG, {
        minInterval: 12 * 60 * 60 * 1000,
      });
    }
  } catch {
    // Periodic Background Sync is optional and only available on supported Chromium PWAs
  }
}

async function checkUpdatesInStandaloneApp() {
  if (typeof window === 'undefined' || !isRunningStandalone()) return;
  if (getCurrentPermission() !== 'granted') return;

  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        registration.update().catch(() => {});
        const targetWorker = navigator.serviceWorker.controller || registration.active;
        if (targetWorker) {
          targetWorker.postMessage({ type: 'CHECK_UPDATES' });
          return;
        }
      }
    } catch {
      // Fall through cleanly if service worker is not active yet
    }
  }
}

function initNotificationObserver() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  sharedPermission = getCurrentPermission();

  if ('permissions' in navigator && typeof navigator.permissions.query === 'function') {
    navigator.permissions
      .query({ name: 'notifications' as PermissionName })
      .then((status) => {
        const sync = () => {
          sharedPermission = getCurrentPermission();
          if (sharedPermission === 'granted') {
            try {
              localStorage.setItem(NOTIFICATION_PREF_KEY, 'true');
            } catch {
              // Ignore storage quota errors
            }
          }
          notifyAll();
        };
        sync();
        status.addEventListener('change', sync);
      })
      .catch(() => {
        // Fallback when Permissions API does not support 'notifications'
      });
  }

  if (isRunningStandalone() && sharedPermission === 'granted') {
    registerPeriodicUpdateSync();
    checkUpdatesInStandaloneApp();
  }
}

if (typeof window !== 'undefined') {
  initNotificationObserver();
}

async function dispatchAppNotification(
  title: string,
  body: string,
  tag: string,
  url = '/'
): Promise<boolean> {
  if (typeof window === 'undefined' || getCurrentPermission() !== 'granted') {
    return false;
  }

  const options: NotificationOptions = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag,
    data: { url },
  };

  try {
    if ('serviceWorker' in navigator) {
      const registration = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
      ]);
      if (registration && typeof registration.showNotification === 'function') {
        await registration.showNotification(title, options);
        return true;
      }
    }
  } catch {
    // Fall back to Window Notification constructor if service worker registration is unavailable
  }

  try {
    new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}

export async function notifyNewSampleVideosIfEnabled(
  remoteVideos: Array<{ id: string; title: string }>
): Promise<void> {
  if (typeof window === 'undefined' || !isRunningStandalone()) return;
  if (getCurrentPermission() !== 'granted' || !('caches' in window)) return;
  if (remoteVideos.length === 0) return;

  try {
    const cache = await caches.open(UPDATE_STATE_CACHE);
    const match = await cache.match(UPDATE_STATE_KEY);
    if (!match) {
      await seedBaselineDirectly();
      return;
    }

    const prevState = (await match.json()) as {
      seenUpdateId?: string;
      seenPortfolioIds?: string[];
    };
    const seenIds = Array.isArray(prevState.seenPortfolioIds) ? prevState.seenPortfolioIds : [];
    const newOnes = remoteVideos.filter((item) => !seenIds.includes(item.id));
    if (newOnes.length === 0) return;

    const mergedIds = Array.from(new Set([...seenIds, ...remoteVideos.map((item) => item.id)]));
    await cache.put(
      UPDATE_STATE_KEY,
      new Response(
        JSON.stringify({
          seenUpdateId: prevState.seenUpdateId || '',
          seenPortfolioIds: mergedIds,
          updatedAt: Date.now(),
        }),
        { headers: { 'Content-Type': 'application/json' } }
      )
    );

    const title =
      newOnes.length === 1
        ? `New Sample Edit: ${newOnes[0].title}`
        : `${newOnes.length} New Sample Edits Added`;
    const body =
      newOnes.length === 1
        ? "Tap to watch the latest edit in Gopi krishna's portfolio."
        : `${newOnes
            .slice(0, 2)
            .map((v) => v.title)
            .join(' · ')} — tap to watch in Portfolio.`;

    await dispatchAppNotification(
      title,
      body,
      `gopi-edits-firestore-${newOnes[0].id}`,
      '/#portfolio'
    );
  } catch {
    // Ignore transient cache or notification errors
  }
}

export function usePWANotifications() {
  const [, setTick] = useState(0);

  useEffect(() => {
    initNotificationObserver();
    sharedPermission = getCurrentPermission();

    const onUpdate = () => setTick((t) => t + 1);
    listeners.add(onUpdate);

    const onFocusOrVisible = () => {
      const latest = getCurrentPermission();
      if (latest !== sharedPermission) {
        sharedPermission = latest;
        notifyAll();
      }
      if (document.visibilityState === 'visible') {
        checkUpdatesInStandaloneApp();
      }
    };

    const onOnline = () => {
      checkUpdatesInStandaloneApp();
    };

    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    window.addEventListener('online', onOnline);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        checkUpdatesInStandaloneApp();
      }
    }, 10 * 60 * 1000);

    return () => {
      listeners.delete(onUpdate);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      window.removeEventListener('online', onOnline);
      window.clearInterval(intervalId);
    };
  }, []);

  const refreshPermission = () => {
    sharedPermission = getCurrentPermission();
    notifyAll();
    if (sharedPermission === 'granted') {
      seedBaselineDirectly();
      registerPeriodicUpdateSync();
    }
    return sharedPermission;
  };

  const enableNotifications = async (): Promise<AppNotificationPermission> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      sharedPermission = 'unsupported';
      notifyAll();
      return 'unsupported';
    }

    const current = getCurrentPermission();
    if (current === 'granted') {
      sharedPermission = 'granted';
      try {
        localStorage.setItem(NOTIFICATION_PREF_KEY, 'true');
      } catch {
        // Ignore storage errors
      }
      notifyAll();
      await registerPeriodicUpdateSync();
      await checkUpdatesInStandaloneApp();
      await dispatchAppNotification(
        'Notifications Active — Gopi Edits',
        'You will be notified whenever new sample edits or portfolio updates arrive.',
        'gopi-edits-active'
      );
      return 'granted';
    }

    if (current === 'denied') {
      sharedPermission = 'denied';
      notifyAll();
      return 'denied';
    }

    sharedRequesting = true;
    notifyAll();

    try {
      // Must be called directly within user gesture so OS / browser app settings toggle automatically
      const result = await Notification.requestPermission();
      sharedPermission = result;

      if (result === 'granted') {
        try {
          localStorage.setItem(NOTIFICATION_PREF_KEY, 'true');
        } catch {
          // Ignore storage errors
        }
        await seedBaselineDirectly();
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({ type: 'SEED_BASELINE' });
        }
        await registerPeriodicUpdateSync();
        await dispatchAppNotification(
          'Notifications Enabled — Gopi Edits',
          'You will automatically receive alerts when new updates or sample edits are published.',
          'gopi-edits-welcome'
        );
      }

      return result;
    } finally {
      sharedRequesting = false;
      notifyAll();
    }
  };

  return {
    permission: sharedPermission,
    isSupported: sharedPermission !== 'unsupported',
    isGranted: sharedPermission === 'granted',
    isDenied: sharedPermission === 'denied',
    isRequesting: sharedRequesting,
    enableNotifications,
    refreshPermission,
  };
}
