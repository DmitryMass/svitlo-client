import { axiosInstance, RateLimitError } from './axios-instance';

const cacheName = 'svitlo-outages-v1';
export const snapshotMaxAge = 24 * 60 * 60_000;
const limits = new Map<string, RateLimitError>();

export interface Snapshot<T> {
  data: T;
  savedAt: number;
}

function cacheKey(path: string) {
  return new URL(axiosInstance.getUri({ url: path }), window.location.origin)
    .href;
}

async function saveSnapshot(path: string, data: unknown) {
  try {
    const cache = await caches.open(cacheName);
    await cache.put(
      cacheKey(path),
      Response.json({ data, savedAt: Date.now() }),
    );
  } catch {
    // Storage is optional in private mode and on devices with no free space.
  }
}

export async function readSnapshot<T>(
  path: string,
  parse: (value: unknown) => T,
  maxAge = snapshotMaxAge,
): Promise<Snapshot<T> | null> {
  try {
    const cache = await caches.open(cacheName);
    const key = cacheKey(path);
    const response = await cache.match(key);
    if (!response) return null;
    const { data, savedAt } = await response.json();
    const age = Date.now() - savedAt;
    if (Number.isFinite(savedAt) && age >= 0 && age < maxAge) {
      return { data: parse(data), savedAt };
    }
    await cache.delete(key);
  } catch {
    // A missing, corrupt or outdated copy must never become an active schedule.
  }
  return null;
}

export async function fetchSchedule<T>(
  path: string,
  parse: (value: unknown) => T,
  signal: AbortSignal,
): Promise<T> {
  // A focus, reconnect or operator switch must also respect Retry-After.
  const limit = limits.get(path);
  if (limit && Date.now() < limit.retryAt) throw limit;
  limits.delete(path);
  try {
    const response = await axiosInstance.get<unknown>(path, { signal });
    const data = parse(response.data);
    void saveSnapshot(path, data);
    return data;
  } catch (error) {
    if (error instanceof RateLimitError) limits.set(path, error);
    throw error;
  }
}
