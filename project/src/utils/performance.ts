import { useEffect, useRef } from 'react';

export const useInterval = (callback: () => void, delay: number | null) => {
  const savedCallback = useRef<() => void>();

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay !== null) {
      const id = setInterval(() => savedCallback.current!(), delay);
      return () => clearInterval(id);
    }
  }, [delay]);
};

export const useThrottle = <T extends any[]>(callback: (...args: T) => void, delay: number) => {
  const lastRun = useRef<number>(0);
  const timeout = useRef<NodeJS.Timeout>();

  return (...args: T) => {
    if (Date.now() - lastRun.current >= delay) {
      callback(...args);
      lastRun.current = Date.now();
    } else {
      clearTimeout(timeout.current);
      timeout.current = setTimeout(() => {
        callback(...args);
        lastRun.current = Date.now();
      }, delay - (Date.now() - lastRun.current));
    }
  };
};

export const useDebounce = <T extends any[]>(callback: (...args: T) => void, delay: number) => {
  const timeout = useRef<NodeJS.Timeout>();

  return (...args: T) => {
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => callback(...args), delay);
  };
};

export const cleanupMemory = () => {
  if (typeof window !== 'undefined' && (window as any).gc) {
    (window as any).gc();
  }
};

export const getMemoryUsage = () => {
  if (typeof performance !== 'undefined' && (performance as any).memory) {
    return {
      used: (performance as any).memory.usedJSHeapSize,
      total: (performance as any).memory.totalJSHeapSize,
      limit: (performance as any).memory.jsHeapSizeLimit,
    };
  }
  return null;
};
