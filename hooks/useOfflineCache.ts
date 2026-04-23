'use client';

import { useCallback, useEffect, useState } from 'react';

type Setter<T> = T | ((prev: T) => T);

export default function useOfflineCache<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        setValue(JSON.parse(raw) as T);
      }
    } catch {
      // Ignore malformed cache entries.
    } finally {
      setReady(true);
    }
  }, [key]);

  const updateCache = useCallback(
    (nextValue: Setter<T>) => {
      setValue((current) => {
        const resolved = typeof nextValue === 'function' ? (nextValue as (prev: T) => T)(current) : nextValue;

        if (typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(key, JSON.stringify(resolved));
          } catch {
            // Ignore storage quota and privacy errors.
          }
        }

        return resolved;
      });
    },
    [key]
  );

  const clearCache = useCallback(() => {
    setValue(initialValue);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Ignore storage errors.
      }
    }
  }, [initialValue, key]);

  return { value, setValue: updateCache, clearCache, ready };
}