// Older WebKit builds use the previous IANA spelling.
const timeZone = (() => {
  try {
    new Intl.DateTimeFormat('uk-UA', { timeZone: 'Europe/Kyiv' });
    return 'Europe/Kyiv';
  } catch {
    return 'Europe/Kiev';
  }
})();
const kyivFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const dayFormat = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
});

const weekdayFormat = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'UTC',
  weekday: 'short',
});

const updateFormat = new Intl.DateTimeFormat('uk-UA', {
  timeZone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function kyivTime(now: Date) {
  const parts = Object.fromEntries(
    kyivFormat.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minute: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

// Advance the calendar date, independent of daylight saving and the device zone.
export function calendarDay(today: string, offset = 0) {
  const date = new Date(today + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + offset);
  return {
    key: date.toISOString().slice(0, 10),
    weekday: (date.getUTCDay() + 6) % 7,
    label: dayFormat.format(date),
    shortName: weekdayFormat.format(date),
    number: date.getUTCDate(),
  };
}

export function scheduleDate(value: string) {
  if (!/(Z|[+-]\d\d:?\d\d)$/i.test(value)) return value.slice(0, 10);
  return kyivTime(new Date(value)).date;
}

// Compare Kyiv wall-clock minutes at the estimated end to account for a clock
// change. A time skipped by the spring transition has no reliable countdown.
export function minutesUntil(now: Date, start: number, nextDay: boolean) {
  const { date, minute } = kyivTime(now);
  const targetDate = nextDay ? calendarDay(date, 1).key : date;
  const estimate = start + (nextDay ? 1440 : 0) - minute;
  const at = (delta: number) =>
    kyivTime(new Date(now.getTime() + delta * 60_000));
  const end = at(estimate);
  if (end.date === targetDate && end.minute === start) return estimate;
  const days = (Date.parse(targetDate) - Date.parse(end.date)) / 86_400_000;
  const adjusted = estimate + days * 1440 + start - end.minute;
  const check = at(adjusted);
  return adjusted > 0 && check.date === targetDate && check.minute === start
    ? adjusted
    : null;
}

export function formatUpdate(
  value: string | number | null | undefined,
  today: string,
) {
  if (!value) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const key = kyivTime(date).date;
  const time = updateFormat.format(date);
  return key === today ? time : `${calendarDay(key).label}, ${time}`;
}

export const minutesToTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return (
    [hours && `${hours} год`, rest && `${rest} хв`].filter(Boolean).join(' ') ||
    '0 хв'
  );
}
