import { useEffect, useRef, useState } from 'react';

const PREF_KEY = 'pool-trainer:keep-screen-on';
const IDLE_MS = 10 * 60_000;

interface Sentinel {
  released?: boolean;
  release(): Promise<unknown>;
  addEventListener(type: 'release', listener: () => void): void;
}

/** Holds a wake lock while it is wanted, the page shows and the player is about. */
export function createScreenLock(request: () => Promise<Sentinel>, visible: () => boolean) {
  let wanted = false;
  let idle = false;
  let pending = false;
  let lock: Sentinel | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const sync = () => {
    if (!wanted || idle || !visible()) {
      const held = lock;
      lock = null;
      held?.release().catch(() => {});
      return;
    }
    if (lock || pending) return;
    pending = true;
    request().then(
      (got) => {
        pending = false;
        if (got.released) return;
        got.addEventListener('release', () => {
          if (lock === got) lock = null;
        });
        lock = got;
        sync(); // the reason to hold it may have gone while waiting
      },
      () => {
        pending = false;
      },
    );
  };

  const touch = () => {
    idle = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      idle = true;
      sync();
    }, IDLE_MS);
    sync();
  };

  const setWanted = (next: boolean) => {
    wanted = next;
    if (next) return touch();
    clearTimeout(timer);
    sync();
  };

  return {
    touch,
    setWanted,
    visibilityChanged: () => (visible() ? touch() : sync()),
  };
}

function readPref(): boolean {
  try {
    return localStorage.getItem(PREF_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function useKeepScreenOn(lessonOpen: boolean) {
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const [on, setOn] = useState(readPref);
  const lockRef = useRef<ReturnType<typeof createScreenLock> | null>(null);

  useEffect(() => {
    if (!supported) return;
    const lock = createScreenLock(
      () => navigator.wakeLock.request('screen'),
      () => document.visibilityState === 'visible',
    );
    lockRef.current = lock;
    window.addEventListener('pointerdown', lock.touch, true);
    window.addEventListener('keydown', lock.touch, true);
    document.addEventListener('visibilitychange', lock.visibilityChanged);
    return () => {
      window.removeEventListener('pointerdown', lock.touch, true);
      window.removeEventListener('keydown', lock.touch, true);
      document.removeEventListener('visibilitychange', lock.visibilityChanged);
      lock.setWanted(false);
    };
  }, [supported]);

  useEffect(() => {
    lockRef.current?.setWanted(on && lessonOpen);
  }, [on, lessonOpen]);

  return {
    supported,
    on,
    setOn(next: boolean) {
      setOn(next);
      try {
        localStorage.setItem(PREF_KEY, next ? 'on' : 'off');
      } catch {
        // the switch still works until the page closes
      }
    },
  };
}

export type ScreenOn = ReturnType<typeof useKeepScreenOn>;
