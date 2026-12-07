import { useEffect, useState } from 'react';

// The browser fires this once, often before React mounts, so catch it early
let deferredPrompt = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  notify();
});
window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  notify();
});

const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// Instagram/Facebook browsers can't install apps
const isInAppBrowser = () => /instagram|fban|fbav/i.test(navigator.userAgent);

export const useInstallApp = () => {
  const [, rerender] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    const update = () => rerender((n) => n + 1);
    listeners.add(update);
    return () => listeners.delete(update);
  }, []);

  // Android/Chrome: open the system install dialog. Others: show the steps.
  const install = async () => {
    if (!deferredPrompt) return setHelpOpen(true);
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    notify();
  };

  const helpType = isInAppBrowser() ? 'inapp' : isIos() ? 'ios' : 'other';

  return {
    install,
    helpOpen,
    helpType,
    closeHelp: () => setHelpOpen(false),
  };
};
