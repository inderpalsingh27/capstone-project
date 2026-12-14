'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from './api';

/** Loads a GET endpoint; `reload` refetches without clearing what is on screen. */
export function useApi<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let stale = false;
    setError(null);
    api<T>(path)
      .then((d) => !stale && setData(d))
      .catch((e) => !stale && setError(errorMessage(e)));
    return () => {
      stale = true;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload };
}
