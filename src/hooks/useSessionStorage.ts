import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';

const SESSION_SYNC_EVENT = 'hls:session-storage-sync';

function getSafeSessionStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function resolveInitial<T>(initialValue: T | (() => T)): T {
  return typeof initialValue === 'function'
    ? (initialValue as () => T)()
    : initialValue;
}

function readFromSessionStorage<T>(
  key: string | null | undefined,
  initialValue: T | (() => T),
): T {
  const fallback = resolveInitial(initialValue);
  if (!key) {
    return fallback;
  }

  const storage = getSafeSessionStorage();
  if (!storage) {
    return fallback;
  }

  try {
    const raw = storage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    // Gracefully recover from malformed JSON or restricted storage access
    return fallback;
  }
}

function notifySameTabListeners(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(
      new CustomEvent<{ key: string }>(SESSION_SYNC_EVENT, {
        detail: { key },
      }),
    );
  } catch {
    // Ignore event dispatch failures in restricted environments
  }
}

/**
 * Synchronizes React state with `window.sessionStorage`.
 *
 * - SSR-safe: guards `window` and `sessionStorage` access.
 * - Avoids unnecessary writes: does not write on initial mount and skips
 *   `setItem` when the serialized value matches what is already stored.
 * - Handles JSON parsing errors and missing keys gracefully.
 * - Re-initializes cleanly when `key` changes (e.g., switching user namespaces).
 * - Exposes a `clearValue` callback to remove the key from `sessionStorage`.
 */
export function useSessionStorage<T>(
  key: string | null | undefined,
  initialValue: T | (() => T),
): [T, Dispatch<SetStateAction<T>>, () => void] {
  const initialValueRef = useRef(initialValue);
  initialValueRef.current = initialValue;

  const [trackedKey, setTrackedKey] = useState(key);
  const [storedValue, setStoredValue] = useState<T>(() =>
    readFromSessionStorage(key, initialValue),
  );

  const valueRef = useRef<T>(storedValue);

  if (trackedKey !== key) {
    const nextForNewKey = readFromSessionStorage(key, initialValueRef.current);
    setTrackedKey(key);
    setStoredValue(nextForNewKey);
    valueRef.current = nextForNewKey;
  }

  useEffect(() => {
    valueRef.current = storedValue;
  }, [storedValue]);

  useEffect(() => {
    if (typeof window === 'undefined' || !key) return;

    const handleSync = (event: Event) => {
      const customEvent = event as CustomEvent<{ key: string }>;
      if (customEvent.detail?.key !== key) return;

      const latest = readFromSessionStorage(key, initialValueRef.current);
      try {
        if (JSON.stringify(latest) === JSON.stringify(valueRef.current)) {
          return;
        }
      } catch {
        // Proceed with update if comparison cannot serialize
      }
      valueRef.current = latest;
      setStoredValue(latest);
    };

    window.addEventListener(SESSION_SYNC_EVENT, handleSync);
    return () => {
      window.removeEventListener(SESSION_SYNC_EVENT, handleSync);
    };
  }, [key]);

  const setValue: Dispatch<SetStateAction<T>> = useCallback(
    (action) => {
      const nextValue =
        typeof action === 'function'
          ? (action as (prev: T) => T)(valueRef.current)
          : action;

      valueRef.current = nextValue;
      setStoredValue(nextValue);

      if (!key) return;
      const storage = getSafeSessionStorage();
      if (!storage) return;

      try {
        if (nextValue === undefined) {
          if (storage.getItem(key) !== null) {
            storage.removeItem(key);
            notifySameTabListeners(key);
          }
          return;
        }

        const serialized = JSON.stringify(nextValue);
        const currentRaw = storage.getItem(key);
        if (currentRaw !== serialized) {
          storage.setItem(key, serialized);
          notifySameTabListeners(key);
        }
      } catch {
        // Keep React state working even if sessionStorage quota is exceeded or blocked
      }
    },
    [key],
  );

  const clearValue = useCallback(() => {
    const resetValue = resolveInitial(initialValueRef.current);
    valueRef.current = resetValue;
    setStoredValue(resetValue);

    if (!key) return;
    const storage = getSafeSessionStorage();
    if (!storage) return;

    try {
      if (storage.getItem(key) !== null) {
        storage.removeItem(key);
        notifySameTabListeners(key);
      }
    } catch {
      // Ignore storage access errors during cleanup
    }
  }, [key]);

  return [storedValue, setValue, clearValue];
}
