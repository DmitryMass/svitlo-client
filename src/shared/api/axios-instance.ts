import axios from 'axios';
import { InvalidScheduleError } from '@/shared/utils/parseGroups';

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL || '/svitlo/',
  // Leave time for the API to report its own 10-second upstream timeout.
  timeout: 13_000,
});

export class RateLimitError extends Error {
  readonly receivedAt = Date.now();
  readonly retryAt: number;

  constructor(retryAfter: unknown) {
    super('Забагато запитів.');
    const seconds = Number(retryAfter);
    const until = typeof retryAfter === 'string' ? Date.parse(retryAfter) : NaN;
    this.retryAt =
      Number.isFinite(seconds) && seconds > 0
        ? this.receivedAt + seconds * 1000
        : until > this.receivedAt
          ? until
          : this.receivedAt + 60_000;
  }
}

axiosInstance.interceptors.response.use(undefined, (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 429) {
    const { headers, data } = error.response;
    throw new RateLimitError(headers['retry-after'] ?? data?.retryAfter);
  }
  throw error;
});

export function shouldRetry(failures: number, error: Error) {
  if (failures > 0 || !axios.isAxiosError(error) || isTimeout(error))
    return false;
  return !error.response || error.response.status >= 500;
}

function isTimeout(error: unknown) {
  return (
    axios.isAxiosError(error) &&
    (error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT' ||
      error.response?.status === 504)
  );
}

export function errorMessage(error: Error, weather = false) {
  if (error instanceof RateLimitError || error instanceof InvalidScheduleError)
    return error.message;
  if (isTimeout(error)) return 'Сервіс надто довго не відповідає.';
  if (axios.isAxiosError(error) && !error.response)
    return 'Перевірте підключення до інтернету.';
  return weather
    ? 'Не вдалося отримати погоду від Open-Meteo.'
    : 'Не вдалося отримати дані від YASNO.';
}
