'use client';

import { useEffect, useState } from 'react';

interface WakeLockSentinelLike {
  released: boolean;
  release(): Promise<void>;
  addEventListener?(type: 'release', listener: () => void): void;
  removeEventListener?(type: 'release', listener: () => void): void;
}

interface NavigatorWithWakeLock {
  wakeLock?: {
    request(type: 'screen'): Promise<WakeLockSentinelLike>;
  };
}

/**
 * Mantém a tela do celular acesa via Screen Wake Lock API enquanto `active` for true
 * (evita apagar durante o preparo com a mão molhada de café/leite).
 */
export function useWakeLock(active: boolean) {
  const [isLocked, setIsLocked] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    const nav = typeof navigator !== 'undefined' ? (navigator as NavigatorWithWakeLock) : null;
    const supported = Boolean(nav?.wakeLock && typeof nav.wakeLock.request === 'function');
    setIsSupported(supported);

    if (!active || !supported || !nav?.wakeLock) {
      setIsLocked(false);
      return;
    }

    let sentinel: WakeLockSentinelLike | null = null;
    let cancelled = false;

    const handleRelease = () => {
      if (!cancelled) setIsLocked(false);
    };

    const requestLock = async () => {
      try {
        if (!nav.wakeLock || cancelled) return;
        const lock = await nav.wakeLock.request('screen');
        if (cancelled) {
          await lock.release().catch(() => {});
          return;
        }
        sentinel = lock;
        sentinel.addEventListener?.('release', handleRelease);
        setIsLocked(true);
      } catch {
        if (!cancelled) setIsLocked(false);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !cancelled) {
        void requestLock();
      }
    };

    void requestLock();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (sentinel) {
        sentinel.removeEventListener?.('release', handleRelease);
        void sentinel.release().catch(() => {});
        sentinel = null;
      }
      setIsLocked(false);
    };
  }, [active]);

  return { isLocked, isSupported };
}
