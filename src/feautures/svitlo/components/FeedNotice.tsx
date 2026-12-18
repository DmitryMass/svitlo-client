import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react';
import { errorMessage } from '@/shared/api/axios-instance';
import { formatUpdate } from '@/shared/utils/time';

interface NoticeProps {
  weather?: boolean;
  online: boolean;
  today: string;
  feed: {
    error: Error | null;
    savedAt?: number;
    retryIn: number;
    isFetching: boolean;
    refresh: () => void;
  };
}

export function FeedNotice({ online, today, feed, weather }: NoticeProps) {
  if (online && !feed.error) return null;
  const saved = formatUpdate(feed.savedAt, today);
  const message = !online
    ? 'Немає інтернету.'
    : feed.error && errorMessage(feed.error, weather);
  const Icon = online ? AlertCircle : WifiOff;

  return (
    <div className="feed-notice">
      <Icon size={19} aria-hidden />
      <div>
        <p role="status">
          <strong>{message}</strong>{' '}
          {saved
            ? `Збережено ${saved}. Дані могли змінитися.`
            : !online && 'Дані оновляться, коли з’явиться зв’язок.'}
        </p>
        {online && (
          <button
            type="button"
            onClick={feed.refresh}
            disabled={feed.isFetching || !!feed.retryIn}
          >
            <RefreshCw
              size={15}
              className={feed.isFetching ? 'rotating' : undefined}
              aria-hidden
            />
            {feed.isFetching
              ? 'Оновлюємо…'
              : feed.retryIn
                ? `Повторити через ${feed.retryIn} с`
                : 'Спробувати ще раз'}
          </button>
        )}
      </div>
    </div>
  );
}

export function ScheduleSkeleton() {
  return (
    <div
      className="schedule-loading"
      role="status"
      aria-label="Завантажуємо інтервали…"
    >
      <span className="skeleton" />
      <span className="skeleton" />
      <span className="skeleton" />
      <span className="skeleton" />
      <span className="skeleton" />
    </div>
  );
}
