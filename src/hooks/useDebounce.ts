'use client';

import { useEffect, useState, useCallback } from 'react';

export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export function useIntersectionObserver(
  options: {
    threshold?: number;
    root?: Element | null;
    rootMargin?: string;
  } = {}
) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [targetRef, setTargetRef] = useState<Element | null>(null);

  useEffect(() => {
    if (!targetRef) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(targetRef);

    return () => observer.disconnect();
  }, [targetRef, options.threshold, options.root, options.rootMargin]);

  return { targetRef: setTargetRef, isIntersecting };
}