"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface UseLocalStorageOptions {
  debounceMs?: number;
  skipWrite?: boolean;
}

export function useLocalStorage<T>(
  key: string, 
  initialValue: T,
  options: UseLocalStorageOptions = {}
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const { debounceMs = 300, skipWrite = false } = options;
  
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      if (typeof window !== "undefined") {
        const item = window.localStorage.getItem(key);
        return item ? JSON.parse(item) : initialValue;
      }
      return initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const timeoutId = useRef<NodeJS.Timeout | null>(null);
  const pendingValue = useRef<T | null>(null);

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (skipWrite || typeof window === "undefined") return;

      // Clear existing timeout
      if (timeoutId.current) {
        clearTimeout(timeoutId.current);
      }

      // Store pending value
      pendingValue.current = valueToStore;

      // Debounce localStorage write
      timeoutId.current = setTimeout(() => {
        if (pendingValue.current !== null) {
          window.localStorage.setItem(key, JSON.stringify(pendingValue.current));
          pendingValue.current = null;
        }
      }, debounceMs);
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue, debounceMs, skipWrite]);

  // Force flush pending writes
  const flush = useCallback(() => {
    if (timeoutId.current && pendingValue.current !== null) {
      clearTimeout(timeoutId.current);
      try {
        window.localStorage.setItem(key, JSON.stringify(pendingValue.current));
      } catch (error) {
        console.error(`Error flushing localStorage key "${key}":`, error);
      }
      pendingValue.current = null;
    }
  }, [key]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutId.current) {
        clearTimeout(timeoutId.current);
      }
      flush();
    };
  }, [flush]);

  // Handle storage events for cross-tab sync
  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === key && e.newValue !== null) {
          try {
            setStoredValue(JSON.parse(e.newValue));
          } catch (error) {
            console.error(`Error parsing storage event for key "${key}":`, error);
          }
        }
      };

      window.addEventListener("storage", handleStorageChange);
      return () => window.removeEventListener("storage", handleStorageChange);
    }
  }, [key]);

  return [storedValue, setValue, flush];
}
