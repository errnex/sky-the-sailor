"use client";

import { useCallback, useEffect, useMemo, useState, type DependencyList } from "react";

type ResourceState<T> = {
  data: T;
  isLoading: boolean;
  error: string;
  refresh: () => Promise<void>;
};

export function useApiResource<T>(
  fetcher: () => Promise<T>,
  initialData: T,
  deps: DependencyList,
  options?: { intervalMs?: number; enabled?: boolean }
): ResourceState<T> {
  const [data, setData] = useState<T>(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const enabled = options?.enabled ?? true;

  // The caller provides a stable dependency list so each resource can refetch when its inputs change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const refresh = useCallback(async () => {
    if (!enabled) return;
    setIsLoading(true);
    setError("");
    try {
      const nextData = await fetcher();
      setData(nextData);
    } catch (fetchError) {
      const message = fetchError instanceof Error ? fetchError.message : "Request failed.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [enabled, ...deps]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!options?.intervalMs || !enabled) return;
    const timer = window.setInterval(() => void refresh(), options.intervalMs);
    return () => window.clearInterval(timer);
  }, [enabled, options?.intervalMs, refresh]);

  return useMemo(
    () => ({ data, isLoading, error, refresh }),
    [data, error, isLoading, refresh]
  );
}
