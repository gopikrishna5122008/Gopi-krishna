const DB_NAME = 'gk_portfolio_reviews_db';
const STORE_NAME = 'review_videos';
const DB_VERSION = 1;

function openVideoDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveReviewVideo(reviewId: string, file: Blob): Promise<void> {
  const db = await openVideoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(file, reviewId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to save video'));
    };
  });
}

export async function loadAllReviewVideos(
  reviewIds: string[]
): Promise<Record<string, string>> {
  if (reviewIds.length === 0) return {};
  const db = await openVideoDb();
  const urls: Record<string, string> = {};

  await Promise.all(
    reviewIds.map(
      (id) =>
        new Promise<void>((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(id);
          req.onsuccess = () => {
            if (req.result instanceof Blob) {
              urls[id] = URL.createObjectURL(req.result);
            }
            resolve();
          };
          req.onerror = () => resolve();
        })
    )
  );

  db.close();
  return urls;
}

export async function deleteReviewVideo(reviewId: string): Promise<void> {
  try {
    const db = await openVideoDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(reviewId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    // Ignore storage cleanup errors
  }
}
