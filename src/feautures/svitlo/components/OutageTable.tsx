import {
  ChevronDown,
  CircleHelp,
  CloudLightning,
  History,
  Zap,
  ZapOff,
} from 'lucide-react';
import { useId, useState } from 'react';
import type { OutageInterval } from '@/shared/types/svitlo.types';
import { duration, minutesToTime } from '@/shared/utils/time';
import { ScheduleLegend } from './ScheduleLegend';

const slotInfo = {
  Definite: { Icon: ZapOff, label: 'Без світла' },
  NotPlanned: { Icon: Zap, label: 'Зі світлом' },
  Possible: { Icon: CloudLightning, label: 'Можливе відключення' },
  Unknown: { Icon: CircleHelp, label: 'Немає даних' },
};

interface OutageTableProps {
  slots: OutageInterval[];
  minute?: number;
  forecast?: boolean;
}

export function OutageTable({
  slots,
  minute,
  forecast = false,
}: OutageTableProps) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const periods = forecast
    ? slots.filter((slot) => slot.type !== 'NotPlanned')
    : slots;
  const past =
    minute === undefined
      ? 0
      : periods.filter((slot) => slot.end <= minute).length;
  return (
    <>
      <ScheduleLegend slots={slots} minute={minute} />
      {past >= 2 && (
        <button
          className="history-toggle"
          type="button"
          aria-controls={listId}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <History size={16} aria-hidden />
          Попередні інтервали ({past})
          <ChevronDown size={16} aria-hidden />
        </button>
      )}
      {periods.length ? (
        <ol
          id={listId}
          className="intervals soft-enter"
          aria-label={
            forecast ? 'Прогнозовані відключення' : 'Інтервали графіка'
          }
        >
          {periods.map(({ start, end, type }, index) => {
            const current =
              minute !== undefined && start <= minute && minute < end;
            const { Icon, label } = slotInfo[type];
            return (
              <li
                key={start}
                data-slot-type={type}
                data-past={index < past || undefined}
                aria-current={current ? 'time' : undefined}
              >
                <div className="interval-clip">
                  <div className="interval-line">
                    <span className="slot-icon">
                      <Icon size={17} aria-hidden />
                    </span>
                    <span className="period">
                      <time>{minutesToTime(start)}</time>
                      <span aria-hidden>–</span>
                      <span className="sr-only">до</span>
                      <span>{minutesToTime(end)}</span>
                    </span>
                    {current && (
                      <span className="now-dot">
                        <span className="sr-only">Зараз</span>
                      </span>
                    )}
                    <span className="slot-label">{label}</span>
                    <span className="slot-duration">
                      {duration(end - start)}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="empty-forecast">У прогнозі відключень немає.</p>
      )}
    </>
  );
}
