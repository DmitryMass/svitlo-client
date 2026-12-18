import { Timer } from 'lucide-react';

import { currentInterval, type DaySchedule } from '@/shared/utils/schedule';
import { duration, minutesToTime, minutesUntil } from '@/shared/utils/time';
import { Dnipro } from './Dnipro';

interface StatusProps {
  schedule: DaySchedule;
  tomorrow: DaySchedule;
  now: Date;
  minute: number;
  loading: boolean;
  missing: boolean;
  offline: boolean;
  failed: boolean;
  saved: boolean;
}

function statusText({
  schedule,
  tomorrow,
  now,
  minute,
  missing,
  offline,
  failed,
}: StatusProps) {
  if (missing)
    return { title: 'Оберіть групу', detail: 'Цієї групи немає в оператора' };
  if (schedule.state === 'emergency')
    return { title: 'Аварійні відключення', detail: 'Графік зараз не діє' };
  if (schedule.state === 'waiting')
    return {
      title: 'Чекаємо на графік',
      detail: 'Оператор ще не підтвердив години',
    };

  const current = currentInterval(schedule, minute, tomorrow);
  if (!current) {
    if (offline)
      return {
        title: 'Немає зв’язку',
        detail: 'Графік на сьогодні недоступний',
      };
    if (failed)
      return { title: 'Графік недоступний', detail: 'Спробуйте ще раз' };
    return { title: 'Немає даних', detail: 'Статус на цей час невідомий' };
  }

  const { slot, next, nextDay } = current;
  const title = {
    NotPlanned: 'Світло є',
    Definite: 'Світла немає',
    Possible: 'Можливе відключення',
    Unknown: 'Немає даних',
  }[slot.type];

  if (!next) {
    const detail =
      slot.type === 'NotPlanned' ? 'До кінця доби' : 'За графіком до 24:00';
    return { title, detail, tone: slot.type };
  }
  if (next.type === 'Unknown') {
    return {
      title,
      detail: `За графіком до ${minutesToTime(slot.end)}`,
      tone: slot.type,
    };
  }

  const action = {
    NotPlanned: slot.type === 'Possible' ? 'Зі світлом' : 'Увімкнення',
    Definite: 'Відключення',
    Possible: 'Можливе відключення',
  }[next.type];
  const remaining = minutesUntil(now, next.start, nextDay);
  return {
    title,
    tone: slot.type,
    detail: `${action}${nextDay ? ' завтра' : ''} о\u00a0${minutesToTime(next.start)}`,
    remaining: remaining ? duration(remaining) : null,
  };
}

export function CurrentStatus(props: StatusProps) {
  if (props.loading) {
    return (
      <section
        className="hero hero-loading"
        role="status"
        aria-label="Завантажуємо графік…"
      >
        <span className="skeleton" />
        <span className="skeleton" />
        <span className="skeleton" />
      </section>
    );
  }

  const { title, tone, detail, remaining } = statusText(props);
  return (
    <section
      className="hero"
      data-tone={tone ?? 'Unknown'}
      aria-label="Стан за графіком на сьогодні"
    >
      <Dnipro tone={tone ?? 'Unknown'} />
      <div className="hero-copy">
        <div className="hero-kicker">
          <span className="status-dot" />
          {props.saved
            ? 'Збережений графік'
            : tone
              ? 'Зараз за графіком'
              : 'Сьогодні'}
          <span aria-hidden>·</span>
          <time>{minutesToTime(props.minute)}</time>
        </div>
        <div aria-live="polite">
          <h2 className={title.length > 15 ? 'long-status' : undefined}>
            {title}
          </h2>
          <p>{detail}</p>
        </div>
        {remaining && (
          <div className="remaining">
            <Timer size={16} aria-hidden />
            Через {remaining}
          </div>
        )}
      </div>
    </section>
  );
}
