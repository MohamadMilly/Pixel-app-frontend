import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface DebouncedController<TArgs extends unknown[]> {
  debounced: (...args: TArgs) => void;
  cancel: () => void;
}

/**
 * Returns a debounced copy of `value` that updates only after `delayMs`
 * has elapsed without `value` changing.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}

/**
 * Returns a stable debounced callback controller (`{ debounced, cancel }`)
 * that delays invoking `callback` until `delayMs` ms have passed since the
 * last call, and automatically clears pending timers on unmount.
 */


export function useDebouncedCallback<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  delayMs: number,
): DebouncedController<TArgs> {
  const callbackRef = useRef(callback);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);
  
  const cancel = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => cancel, [cancel]);

  const debounced = useCallback(
    (...args: TArgs) => {
      cancel();
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        callbackRef.current(...args);
      }, delayMs);
    },
    [cancel, delayMs],
  );

  return useMemo(() => ({ debounced, cancel }), [debounced, cancel]);
}
