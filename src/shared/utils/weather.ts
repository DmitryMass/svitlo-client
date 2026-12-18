import * as z from 'zod/mini';
import { calendarDay, minutesToTime } from './time.ts';

const date = z.iso.date();
const stamp = z
  .string()
  .check(z.regex(/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d$/));
const percentage = z.number().check(z.gte(0), z.lte(100));
const daylight = z.int().check(z.gte(0), z.lte(1));
const temperatures = z.array(z.nullable(z.number()));
const codes = z.array(z.nullable(z.int()));
const chances = z.array(z.nullable(percentage));

const schema = z
  .object({
    current: z.object({
      time: stamp.check(
        z.refine((value) => date.safeParse(value.slice(0, 10)).success),
      ),
      temperature_2m: z.number(),
      apparent_temperature: z.number(),
      relative_humidity_2m: percentage,
      weather_code: z.int(),
      is_day: daylight,
      wind_speed_10m: z.number().check(z.gte(0)),
    }),
    hourly: z.object({
      time: z.array(stamp).check(z.minLength(24)),
      temperature_2m: temperatures,
      weather_code: codes,
      is_day: z.array(z.nullable(daylight)),
      precipitation_probability: chances,
    }),
    daily: z.object({
      time: z.array(date).check(z.length(7)),
      sunrise: z.array(stamp),
      sunset: z.array(stamp),
      temperature_2m_min: temperatures,
      temperature_2m_max: temperatures,
      weather_code: codes,
      precipitation_probability_max: chances,
    }),
  })
  .check(
    z.refine(
      ({ hourly, daily }) =>
        [hourly, daily].every((series) =>
          Object.values(series).every(
            (column) => column.length === series.time.length,
          ),
        ) &&
        daily.time.every(
          (day, i) =>
            calendarDay(daily.time[0], i).key === day &&
            daily.sunrise[i].startsWith(day) &&
            daily.sunset[i].startsWith(day),
        ),
    ),
  );

export type Weather = z.infer<typeof schema>;
export function parseWeather(value: unknown) {
  return schema.parse(value);
}

export function degrees(value: number | null) {
  return value === null
    ? '—'
    : String(Math.round(value)).replace('-', '−') + '°';
}

export function nextHours(times: string[], today: string, minute: number) {
  const start = today + 'T' + minutesToTime(minute - (minute % 60));
  const index = times.findIndex((time) => time >= start);
  return index < 0
    ? []
    : times
        .slice(index, index + 24)
        .map((time, i) => ({ time, index: index + i }));
}

// WMO interpretation codes used by Open-Meteo.
export function condition(code: number | null) {
  if (code === 0) return { kind: 'clear', label: 'Ясно' };
  if (code === 1) return { kind: 'partly', label: 'Переважно ясно' };
  if (code === 2) return { kind: 'partly', label: 'Мінлива хмарність' };
  if (code === 3) return { kind: 'cloud', label: 'Хмарно' };
  if (code === 45 || code === 48) return { kind: 'fog', label: 'Туман' };
  if (code === null) return { kind: 'unknown', label: 'Немає даних' };
  if ([51, 53, 55].includes(code)) return { kind: 'rain', label: 'Мряка' };
  if ([56, 57, 66, 67].includes(code))
    return { kind: 'rain', label: 'Крижаний дощ' };
  if ([61, 63, 65].includes(code))
    return { kind: 'rain', label: code === 65 ? 'Сильний дощ' : 'Дощ' };
  if ([80, 81, 82].includes(code)) return { kind: 'rain', label: 'Злива' };
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return { kind: 'snow', label: code === 75 ? 'Сильний сніг' : 'Сніг' };
  if ([95, 96, 99].includes(code))
    return { kind: 'storm', label: code === 95 ? 'Гроза' : 'Гроза з градом' };
  return { kind: 'unknown', label: 'Немає даних' };
}
