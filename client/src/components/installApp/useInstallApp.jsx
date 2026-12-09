import { useEffect, useState } from "react";

// The browser fires this once, often before React mounts, so catch it early
let deferredPrompt = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  notify();
});
window.addEventListener("appinstalled", () => {
  deferredPrompt = null;
  notify();
});

const ua = navigator.userAgent;

const isIos = () =>
  /iphone|ipad|ipod/i.test(ua) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// Instagram/Facebook browsers can't install apps
const isInAppBrowser = () => /instagram|fban|fbav/i.test(ua);

// Safari on Mac: installs from File → Add to Dock
const isMacSafari = () =>
  /Macintosh/.test(ua) &&
  /Safari/.test(ua) &&
  !/Chrome|Chromium|Edg|Firefox|OPR/.test(ua);

// Which install steps the visitor needs
const getHelpType = () => {
  if (isInAppBrowser()) return "inapp";
  if (isMacSafari() && navigator.maxTouchPoints === 0) return "mac-safari";
  if (!isIos()) return "other";
  if (/CriOS|FxiOS|EdgiOS/.test(ua)) return "ios-other"; // Share is at the top
  const safariVersion = Number(ua.match(/Version\/(\d+)/)?.[1]);
  return safariVersion >= 26 ? "ios-safari" : "ios-safari-old"; // 26+: Share is under •••
};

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

  return {
    install,
    helpOpen,
    helpType: getHelpType(),
    closeHelp: () => setHelpOpen(false),
  };
};
