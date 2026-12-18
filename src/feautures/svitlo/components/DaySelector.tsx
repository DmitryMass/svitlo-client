import type { Day } from '@/shared/types/svitlo.types';
import { calendarDay } from '@/shared/utils/time';

interface DaySelectorProps {
  today: string;
  value: Day;
  onValueChange: (value: Day) => void;
}

export function DaySelector({ today, value, onValueChange }: DaySelectorProps) {
  return (
    <div className="day-switch" role="group" aria-label="День графіка">
      {(['today', 'tomorrow'] as const).map((day, index) => (
        <button
          type="button"
          key={day}
          aria-pressed={value === day}
          onClick={() => onValueChange(day)}
        >
          {index === 0 ? 'Сьогодні' : 'Завтра'}
          <span>{calendarDay(today, index).label}</span>
        </button>
      ))}
    </div>
  );
}
