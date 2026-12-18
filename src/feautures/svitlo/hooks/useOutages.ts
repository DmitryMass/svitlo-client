import { onlineManager, useQuery } from '@tanstack/react-query';
import { useEffect, useState, useSyncExternalStore } from 'react';

import { RateLimitError } from '@/shared/api/axios-instance';
import {
  fetchSchedule,
  readSnapshot,
  snapshotMaxAge,
} from '@/shared/api/svitlo-api';
import type { DsoId } from '@/shared/types/svitlo.types';
import { parsePlanned, parseProbable } from '@/shared/utils/parseGroups';

const subscribe = (notify: () => void) => onlineManager.subscribe(notify);

export function useCooldown(error: Error | null) {
  const limit = error instanceof RateLimitError ? error : null;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!limit) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setTick(now);
      if (now >= limit.retryAt) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [limit]);

  if (!limit) return 0;
  return Math.max(
    0,
    Math.ceil((limit.retryAt - Math.max(tick, limit.receivedAt)) / 1000),
  );
}

export function useCachedFeed<T>(
  path: string,
  date: string,
  now: number,
  online: boolean,
  parse: (value: unknown) => T,
  refreshMs = 5 * 60_000,
  maxAge = snapshotMaxAge,
) {
  const queryKey = ['svitlo', path, date];
  const query = useQuery({
    queryKey,
    staleTime: refreshMs,
    refetchInterval: refreshMs,
    queryFn: ({ signal }) => fetchSchedule(path, parse, signal),
  });

  // Read the local copy alongside the request so a weak connection does not
  // force a returning user to wait for a timeout. Network data always wins.
  const copy = useQuery({
    queryKey: [...queryKey, 'offline'],
    queryFn: () => readSnapshot(path, parse, maxAge),
    enabled: !query.data,
    networkMode: 'always',
    refetchInterval: false,
    refetchOnWindowFocus: false,
    gcTime: 0,
  });

  const retryIn = useCooldown(query.error);
  // An installed PWA can remain open offline long after it read a valid copy.
  const savedAt = query.dataUpdatedAt || copy.data?.savedAt;
  const expired = savedAt !== undefined && now - savedAt >= maxAge;
  const data = expired ? undefined : (query.data ?? copy.data?.data);
  return {
    data,
    savedAt: data ? savedAt : undefined,
    isCopy: !!data && (!online || !query.data || query.isError),
    isLoading:
      !data &&
      ((!query.data && copy.isPending) ||
        (online && (query.isPending || query.isFetching))),
    isFetching: query.isFetching,
    error: query.error,
    retryIn,
    async refresh() {
      if (!online || retryIn || query.isFetching) return false;
      const result = await query.refetch();
      return result.isSuccess;
    },
  };
}

export function useOutages(dsoId: DsoId, date: string, now: number) {
  const online = useSyncExternalStore(subscribe, () =>
    onlineManager.isOnline(),
  );
  const planned = useCachedFeed(
    `planned-outages/${dsoId}`,
    date,
    now,
    online,
    parsePlanned,
  );
  const probable = useCachedFeed(
    `probable-outages/${dsoId}`,
    date,
    now,
    online,
    (data) => parseProbable(data, dsoId),
  );

  return { online, planned, probable };
}
