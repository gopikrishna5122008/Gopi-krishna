const UPDATE_STATE_CACHE = 'gopi-edits-update-state';
const UPDATE_STATE_KEY = '/_update_state.json';
const NOTIF_PREF_CACHE_KEY = '/_notification_pref.json';
let activeUpdateCheck = null;

async function isNotificationPrefEnabled() {
  try {
    const cache = await caches.open(UPDATE_STATE_CACHE);
    const match = await cache.match(NOTIF_PREF_CACHE_KEY);
    if (!match) return true;
    const data = await match.json();
    return data.enabled !== false;
  } catch {
    return true;
  }
}

async function fetchLatestUpdatesManifest() {
  const response = await fetch(`/updates.json?t=${Date.now()}`, {
    cache: 'no-store',
  });
  if (!response.ok) return null;
  return response.json();
}

async function readSeenUpdateState() {
  const cache = await caches.open(UPDATE_STATE_CACHE);
  const match = await cache.match(UPDATE_STATE_KEY);
  if (!match) return null;
  try {
    return await match.json();
  } catch {
    return null;
  }
}

async function writeSeenUpdateState(manifest) {
  const cache = await caches.open(UPDATE_STATE_CACHE);
  const state = {
    seenUpdateId: (manifest.update && manifest.update.id) || '',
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
  return state;
}

async function seedUpdateBaseline() {
  try {
    const manifest = await fetchLatestUpdatesManifest();
    if (manifest) {
      await writeSeenUpdateState(manifest);
    }
  } catch {
    // Ignore offline errors when seeding baseline
  }
}

async function checkAndNotifyForUpdates() {
  if (activeUpdateCheck) return activeUpdateCheck;

  activeUpdateCheck = (async () => {
    try {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
        return;
      }

      const prefEnabled = await isNotificationPrefEnabled();
      if (!prefEnabled) {
        return;
      }

      const manifest = await fetchLatestUpdatesManifest();
      if (!manifest) return;

      const prevState = await readSeenUpdateState();
      if (!prevState) {
        await writeSeenUpdateState(manifest);
        return;
      }

      const prevPortfolioIds = Array.isArray(prevState.seenPortfolioIds)
        ? prevState.seenPortfolioIds
        : [];
      const currentPortfolio = Array.isArray(manifest.portfolio) ? manifest.portfolio : [];
      const newItems = currentPortfolio.filter((item) => !prevPortfolioIds.includes(item.id));
      const nextUpdateId = (manifest.update && manifest.update.id) || '';
      const hasNewAnnouncement = Boolean(nextUpdateId && nextUpdateId !== prevState.seenUpdateId);

      if (newItems.length === 0 && !hasNewAnnouncement) {
        return;
      }

      // Persist new state before displaying to prevent duplicate notifications
      await writeSeenUpdateState(manifest);

      let title = (manifest.update && manifest.update.title) || 'New Update — Gopi Edits';
      let body =
        (manifest.update && manifest.update.message) ||
        'Fresh updates are live in the portfolio.';
      let url = (manifest.update && manifest.update.url) || '/#portfolio';

      if (newItems.length === 1) {
        title = `New Sample Edit: ${newItems[0].title}`;
        body = 'Tap to watch the new edit inside Gopi Edits.';
        url = '/#portfolio';
      } else if (newItems.length > 1) {
        title = `${newItems.length} New Sample Edits Added`;
        const previewTitles = newItems
          .slice(0, 2)
          .map((item) => item.title)
          .join(' · ');
        body = `${previewTitles} — tap to watch in Portfolio.`;
        url = '/#portfolio';
      }

      await self.registration.showNotification(title, {
        body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: `gopi-edits-update-${nextUpdateId || newItems.map((i) => i.id).join('-')}`,
        renotify: true,
        data: { url },
      });
    } catch {
      // Ignore transient network errors during background update checks
    } finally {
      activeUpdateCheck = null;
    }
  })();

  return activeUpdateCheck;
}

self.addEventListener('activate', (event) => {
  event.waitUntil(checkAndNotifyForUpdates());
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'gopi-edits-updates') {
    event.waitUntil(checkAndNotifyForUpdates());
  }
});

self.addEventListener('message', (event) => {
  const payload = event.data;
  if (!payload || typeof payload !== 'object') return;
  if (payload.type === 'SEED_BASELINE') {
    event.waitUntil(seedUpdateBaseline());
  } else if (payload.type === 'CHECK_UPDATES') {
    event.waitUntil(checkAndNotifyForUpdates());
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetPath = (event.notification.data && event.notification.data.url) || '/';
  const targetUrl = new URL(targetPath, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          if ('navigate' in client && client.url !== targetUrl) {
            return client.navigate(targetUrl).then((navigated) => (navigated ? navigated.focus() : client.focus()));
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
