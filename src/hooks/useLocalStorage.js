import { useEffect, useState } from 'react';

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    if (typeof window === 'undefined') {
      return resolveValue(initialValue);
    }

    try {
      const rawValue = window.localStorage.getItem(key);
      return rawValue ? JSON.parse(rawValue) : resolveValue(initialValue);
    } catch (error) {
      console.error(`Failed to read localStorage key "${key}":`, error);
      return resolveValue(initialValue);
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(`Failed to write localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

function resolveValue(initialValue) {
  return typeof initialValue === 'function' ? initialValue() : initialValue;
}
