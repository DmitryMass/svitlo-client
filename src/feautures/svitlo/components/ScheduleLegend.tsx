import type { OutageInterval, SlotType } from '@/shared/types/svitlo.types';
import { duration } from '@/shared/utils/time';

const legend: Record<SlotType, string> = {
  NotPlanned: 'Зі світлом',
  Definite: 'Без світла',
  Possible: 'Можливо без світла',
  Unknown: 'Невідомо',
};

interface LegendProps {
  slots: OutageInterval[];
  minute?: number;
}

export function ScheduleLegend({ slots, minute }: LegendProps) {
  return (
    <div className="overview">
      <div className="day-bar" aria-hidden>
        {slots.map(({ start, end, type }) => (
          <span
            key={start}
            data-slot-type={type}
            style={{ width: `${(end - start) / 14.4}%` }}
          />
        ))}
        {minute !== undefined && (
          <i className="time-marker" style={{ left: `${minute / 14.4}%` }} />
        )}
      </div>
      <div className="hour-labels" aria-hidden>
        <span>00</span>
        <span>06</span>
        <span>12</span>
        <span>18</span>
        <span>24</span>
      </div>
      <ul className="totals" aria-label="Тривалість за добу">
        {(Object.keys(legend) as SlotType[]).map((type) => {
          const minutes = slots.reduce(
            (sum, slot) =>
              slot.type === type ? sum + slot.end - slot.start : sum,
            0,
          );
          return minutes ? (
            <li key={type} data-slot-type={type}>
              <span>{legend[type]}</span>
              <strong>{duration(minutes)}</strong>
            </li>
          ) : null;
        })}
      </ul>
    </div>
  );
}
