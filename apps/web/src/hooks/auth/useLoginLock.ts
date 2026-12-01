import { useEffect, useState } from 'react';

const LOCK_STORAGE_KEY = 'arcane-chronicles:login-locked-until';

const readLockedUntil = () => {
  try {
    const value = Number(localStorage.getItem(LOCK_STORAGE_KEY));
    return value > Date.now() ? value : undefined;
  } catch {
    return undefined;
  }
};

const storeLockedUntil = (value?: number) => {
  try {
    if (value) {
      localStorage.setItem(LOCK_STORAGE_KEY, String(value));
    } else {
      localStorage.removeItem(LOCK_STORAGE_KEY);
    }
  } catch {
    return;
  }
};

export function useLoginLock() {
  const [lockedUntil, setLockedUntil] = useState<number>();

  useEffect(() => {
    setLockedUntil(readLockedUntil());
  }, []);

  useEffect(() => {
    if (!lockedUntil) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setLockedUntil(undefined);
      storeLockedUntil(undefined);
    }, lockedUntil - Date.now());
    return () => clearTimeout(timer);
  }, [lockedUntil]);

  const lock = (retryAfter: number) => {
    const until = Date.now() + retryAfter * 1000;
    setLockedUntil(until);
    storeLockedUntil(until);
  };

  return {
    lock,
    isLocked: lockedUntil !== undefined,
    lockedMinutes: lockedUntil ? Math.ceil((lockedUntil - Date.now()) / 60000) : 0,
  };
}
