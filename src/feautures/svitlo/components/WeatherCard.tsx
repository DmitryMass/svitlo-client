import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import { useRef } from 'react';
import { calendarDay, minutesToTime } from '@/shared/utils/time';
import {
  condition,
  degrees,
  nextHours,
  parseWeather,
  type Weather,
} from '@/shared/utils/weather';
import { useCachedFeed } from '../hooks/useOutages';
import { Disclosure } from './Disclosure';
import { FeedNotice } from './FeedNotice';
import { WeatherIcon, WeatherPaint } from './WeatherIcon';

interface WeatherProps {
  today: string;
  now: number;
  minute: number;
  online: boolean;
  wide: boolean;
}

function Hourly({
  hourly,
  today,
  minute,
}: {
  hourly: Weather['hourly'];
  today: string;
  minute: number;
}) {
  const list = useRef<HTMLOListElement>(null);
  const hours = nextHours(hourly.time, today, minute);
  function move(direction: number) {
    const el = list.current;
    if (el) el.scrollBy({ left: direction * (el.clientWidth - 60) });
  }
  if (!hours.length) return null;
  return (
    <div className="weather-hours">
      <div className="hours-heading">
        <h3>Погодинно</h3>
        <button
          type="button"
          aria-label="Попередні години"
          onClick={() => move(-1)}
        >
          <ChevronLeft size={17} />
        </button>
        <button
          type="button"
          aria-label="Наступні години"
          onClick={() => move(1)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
      <ol ref={list} tabIndex={0} aria-label="Погодинний прогноз на 24 години">
        {hours.map(({ time, index }) => {
          const chance = hourly.precipitation_probability[index];
          const clock = time.slice(11);
          return (
            <li key={time}>
              <time
                dateTime={time}
                aria-label={
                  (time.startsWith(today) ? 'Сьогодні ' : 'Завтра ') + clock
                }
              >
                {clock}
              </time>
              <WeatherIcon
                code={hourly.weather_code[index]}
                day={hourly.is_day[index] === 1}
              />
              <strong>{degrees(hourly.temperature_2m[index])}</strong>
              {chance !== null && chance > 0 && (
                <span
                  className="rain-chance"
                  aria-label={'Імовірність опадів ' + chance + '%'}
                >
                  {chance}%
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function WeatherWeek({
  daily,
  today,
  wide,
}: {
  daily: Weather['daily'];
  today: string;
  wide: boolean;
}) {
  const days = daily.time
    .map((date, index) => ({ date, index }))
    .filter((day) => day.date >= today);
  if (!days.length) return null;
  const temps = [
    ...daily.temperature_2m_min,
    ...daily.temperature_2m_max,
  ].filter((t) => t !== null);
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const extent = Math.max(1, max - min);
  const tomorrow = calendarDay(today, 1).key;
  return (
    <div className="weather-week">
      <Disclosure
        heading="h3"
        initiallyOpen={wide}
        title={
          <>
            <CalendarDays size={19} aria-hidden />
            {days.length === 7 ? 'Прогноз на 7 днів' : 'Прогноз погоди'}
          </>
        }
      >
        <ol>
          {days.map(({ date, index }) => {
            const day = calendarDay(date);
            const low = daily.temperature_2m_min[index];
            const high = daily.temperature_2m_max[index];
            const chance = daily.precipitation_probability_max[index];
            return (
              <li key={date}>
                <time dateTime={date}>
                  {date === today
                    ? 'Сьогодні'
                    : date === tomorrow
                      ? 'Завтра'
                      : day.shortName + ', ' + day.number}
                </time>
                <WeatherIcon code={daily.weather_code[index]} day />
                <span className="rain-chance">
                  {chance !== null && (
                    <>
                      <Droplet size={12} aria-hidden />
                      <span className="sr-only">Імовірність опадів </span>
                      {chance}%
                    </>
                  )}
                </span>
                <span className="weather-low">
                  <span className="sr-only">Мінімум </span>
                  {degrees(low)}
                </span>
                <span className="temp-range" aria-hidden>
                  {low !== null && high !== null && (
                    <span
                      style={{
                        left: ((low - min) / extent) * 100 + '%',
                        right: ((max - high) / extent) * 100 + '%',
                      }}
                    />
                  )}
                </span>
                <strong>
                  <span className="sr-only">Максимум </span>
                  {degrees(high)}
                </strong>
              </li>
            );
          })}
        </ol>
      </Disclosure>
    </div>
  );
}

function WeatherNow({
  data: { current, daily },
  today,
  minute,
  saved,
}: {
  data: Weather;
  today: string;
  minute: number;
  saved: boolean;
}) {
  const day = current.is_day === 1;
  const time = today + 'T' + minutesToTime(minute);
  const light = [...daily.sunrise, ...daily.sunset]
    .sort()
    .find((at) => at > time);
  const rising = light && daily.sunrise.includes(light);
  const LightIcon = rising ? Sunrise : Sunset;
  const { label, kind } = condition(current.weather_code);
  return (
    <div className="weather-now" data-sky={day ? kind : 'night'}>
      <div className="weather-art" aria-hidden>
        <WeatherIcon code={current.weather_code} day={day} hero />
      </div>
      <h2 id="weather-title">Погода · Дніпро</h2>
      <time dateTime={current.time}>
        {saved ? 'Копія · дані на ' : 'На '}
        {!current.time.startsWith(today) &&
          calendarDay(current.time.slice(0, 10)).label + ', '}
        {current.time.slice(11)}
      </time>
      <div className="weather-temp">
        {degrees(current.temperature_2m)}
        <span className="sr-only"> Цельсія</span>
      </div>
      <strong>{label}</strong>
      <p>Відчувається як {degrees(current.apparent_temperature)}</p>
      <dl>
        <div>
          <dt>
            <Wind size={16} aria-hidden />
            Вітер
          </dt>
          <dd>{current.wind_speed_10m.toLocaleString('uk-UA')} м/с</dd>
        </div>
        <div>
          <dt>
            <Droplet size={15} aria-hidden />
            Вологість
          </dt>
          <dd>{current.relative_humidity_2m}%</dd>
        </div>
        {light && (
          <div>
            <dt>
              <LightIcon size={16} aria-hidden />
              {rising ? 'Схід' : 'Захід'}
            </dt>
            <dd>
              <time dateTime={light}>{light.slice(11)}</time>
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

export function WeatherCard({
  today,
  now,
  minute,
  online,
  wide,
}: WeatherProps) {
  const feed = useCachedFeed(
    'weather',
    today,
    now,
    online,
    parseWeather,
    30 * 60_000,
    6 * 60 * 60_000,
  );
  const { data } = feed;
  return (
    <section className="weather surface" aria-labelledby="weather-title">
      {!data && <h2 id="weather-title">Погода · Дніпро</h2>}
      {feed.isLoading ? (
        <div
          className="weather-loading skeleton"
          role="status"
          aria-label="Завантажуємо погоду…"
        />
      ) : (
        <FeedNotice feed={feed} today={today} online={online} weather />
      )}
      {data && (
        <div className="weather-content soft-enter">
          <WeatherPaint />
          <div className="weather-summary">
            <WeatherNow
              data={data}
              today={today}
              minute={minute}
              saved={feed.isCopy}
            />
            <Hourly hourly={data.hourly} today={today} minute={minute} />
          </div>
          <WeatherWeek daily={data.daily} today={today} wide={wide} />
        </div>
      )}
      <p className="weather-credit">
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open-Meteo
        </a>
        <span>·</span>
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noopener noreferrer"
        >
          CC BY 4.0
        </a>
        <span>Температуру округлено</span>
      </p>
    </section>
  );
}
