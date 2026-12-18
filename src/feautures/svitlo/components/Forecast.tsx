import { CalendarRange } from 'lucide-react';
import { useState } from 'react';
import type { Day, DsoId, Group } from '@/shared/types/svitlo.types';
import { withGaps } from '@/shared/utils/parseGroups';
import { calendarDay } from '@/shared/utils/time';
import type { useOutages } from '../hooks/useOutages';
import { FeedNotice, ScheduleSkeleton } from './FeedNotice';
import { OutageTable } from './OutageTable';
import { Disclosure } from './Disclosure';

interface ForecastProps {
  feed: ReturnType<typeof useOutages>['probable'];
  online: boolean;
  today: string;
  day: Day;
  group: Group;
  dsoId: DsoId;
  show: boolean;
}

export function Forecast({
  feed,
  online,
  today,
  day,
  group,
  dsoId,
  show,
}: ForecastProps) {
  const [offset, setOffset] = useState(day === 'today' ? 0 : 1);
  const days = Array.from({ length: 7 }, (_, index) =>
    calendarDay(today, index),
  );
  const selected = days[offset];
  const slots =
    feed.data?.[3].dsos[dsoId]?.groups[group]?.slots[selected.weekday];

  return (
    <section className="forecast surface">
      <Disclosure
        initiallyOpen={show || (!!feed.error && !feed.data)}
        title={
          <>
            <CalendarRange aria-hidden size={21} />
            {feed.isCopy ? 'Збережений прогноз' : 'Прогноз на тиждень'}
          </>
        }
      >
        <div className="forecast-body">
          <p className="forecast-note">
            Орієнтовні години відключень. Уточнений графік на день має
            пріоритет.
          </p>
          <FeedNotice online={online} today={today} feed={feed} />
          {feed.isLoading ? (
            <ScheduleSkeleton />
          ) : feed.data ? (
            <>
              <div className="week" role="group" aria-label="День прогнозу">
                {days.map(({ key, shortName, number, label }, index) => (
                  <button
                    type="button"
                    key={key}
                    aria-label={`${shortName}, ${label}`}
                    aria-pressed={index === offset}
                    onClick={() => setOffset(index)}
                  >
                    <span>{shortName}</span>
                    <strong>{number}</strong>
                  </button>
                ))}
              </div>
              <div aria-live="polite" className="soft-enter" key={selected.key}>
                <h3>Можливі відключення · {selected.label}</h3>
                {slots?.length ? (
                  <OutageTable slots={withGaps(slots)} forecast />
                ) : (
                  <p className="empty-forecast">
                    Для цієї групи на обраний день немає прогнозу.
                  </p>
                )}
              </div>
            </>
          ) : null}
        </div>
      </Disclosure>
    </section>
  );
}
