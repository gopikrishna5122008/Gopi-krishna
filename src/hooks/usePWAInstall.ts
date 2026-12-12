import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type PlatformKind = 'ios' | 'android' | 'desktop';

// Module-level store so buttons mounted later (e.g. mobile menu drawer) never miss beforeinstallprompt
let sharedDeferredPrompt: BeforeInstallPromptEvent | null = null;
let sharedInstalled = false;
let sharedStandalone = false;
const listeners = new Set<() => void>();
let initialized = false;

function checkStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function notifyListeners() {
  listeners.forEach((cb) => cb());
}

function initGlobalListeners() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  sharedStandalone = checkStandalone();
  sharedInstalled = sharedStandalone;

  const standaloneMedia = window.matchMedia('(display-mode: standalone)');
  const onDisplayModeChange = () => {
    sharedStandalone = checkStandalone();
    if (sharedStandalone) {
      sharedInstalled = true;
    }
    notifyListeners();
  };
  standaloneMedia.addEventListener('change', onDisplayModeChange);

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    sharedDeferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    sharedInstalled = true;
    sharedDeferredPrompt = null;
    notifyListeners();
  });
}

if (typeof window !== 'undefined') {
  initGlobalListeners();
}

export function usePWAInstall() {
  const [, setTick] = useState(0);
  const [platform, setPlatform] = useState<PlatformKind>('desktop');
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);

  useEffect(() => {
    initGlobalListeners();

    const ua = window.navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) {
      setPlatform('ios');
    } else if (/android/.test(ua)) {
      setPlatform('android');
    } else {
      setPlatform('desktop');
    }

    setIsInAppBrowser(
      /\bwv\b|fban|fbav|instagram|whatsapp|telegram|line\/|micromessenger|snapchat/i.test(ua)
    );

    const onUpdate = () => setTick((t) => t + 1);
    listeners.add(onUpdate);
    return () => {
      listeners.delete(onUpdate);
    };
  }, []);

  const install = async () => {
    if (!sharedDeferredPrompt) return false;
    await sharedDeferredPrompt.prompt();
    const { outcome } = await sharedDeferredPrompt.userChoice;
    if (outcome === 'accepted') {
      sharedInstalled = true;
      sharedDeferredPrompt = null;
      notifyListeners();
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(sharedDeferredPrompt),
    isInstalled: sharedInstalled,
    isStandalone: sharedStandalone,
    isIOS: platform === 'ios',
    platform,
    isInAppBrowser,
    install,
  };
}
