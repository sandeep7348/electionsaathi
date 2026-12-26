import { useSyncExternalStore } from 'react';

// Android and desktop browsers offer an install prompt once. It is kept here until the person taps our button.
let offer = null; const listeners = new Set(), tell = () => listeners.forEach(f => f());
const subscribe = f => { listeners.add(f); return () => listeners.delete(f); };
export function startApp() {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; tell(); });
  addEventListener('appinstalled', () => { offer = null; tell(); });
  if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {}); // The site works without it.
}
export const useInstallOffer = () => useSyncExternalStore(subscribe, () => offer);
export async function install() { const e = offer; offer = null; tell(); await e?.prompt(); }
export const isInstalled = () => Boolean(globalThis.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone);
export const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

const query = '(max-width: 767px)', phone = () => globalThis.matchMedia?.(query);
export const useIsPhone = () => useSyncExternalStore(f => { const m = phone(); m?.addEventListener('change', f); return () => m?.removeEventListener('change', f); }, () => Boolean(phone()?.matches));
