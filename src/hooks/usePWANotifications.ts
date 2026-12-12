import { useEffect, useState } from 'react';

export type AppNotificationPermission = NotificationPermission | 'unsupported';

const NOTIFICATION_PREF_KEY = 'gk_app_notifications_enabled';

let sharedPermission: AppNotificationPermission = 'unsupported';
let sharedRequesting = false;
let initialized = false;
const listeners = new Set<() => void>();

function getCurrentPermission(): AppNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function notifyAll() {
  listeners.forEach((cb) => cb());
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
}

if (typeof window !== 'undefined') {
  initNotificationObserver();
}

async function dispatchAppNotification(title: string, body: string, tag: string): Promise<boolean> {
  if (typeof window === 'undefined' || getCurrentPermission() !== 'granted') {
    return false;
  }

  const options: NotificationOptions = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag,
    data: { url: '/' },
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

export function usePWANotifications() {
  const [, setTick] = useState(0);

  useEffect(() => {
    initNotificationObserver();
    sharedPermission = getCurrentPermission();

    const onUpdate = () => setTick((t) => t + 1);
    listeners.add(onUpdate);

    const onFocus = () => {
      const latest = getCurrentPermission();
      if (latest !== sharedPermission) {
        sharedPermission = latest;
        notifyAll();
      }
    };
    window.addEventListener('focus', onFocus);

    return () => {
      listeners.delete(onUpdate);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const refreshPermission = () => {
    sharedPermission = getCurrentPermission();
    notifyAll();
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
      await dispatchAppNotification(
        'Notifications Active — Gopi Edits',
        'App notifications are turned on in your device settings.',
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
        await dispatchAppNotification(
          'Notifications Enabled — Gopi Edits',
          'Notifications are now enabled for your installed app.',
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
