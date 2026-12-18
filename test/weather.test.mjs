import assert from 'node:assert/strict';
import test from 'node:test';
import { calendarDay, minutesToTime } from '../src/shared/utils/time.ts';
import {
  condition,
  degrees,
  nextHours,
  parseWeather,
} from '../src/shared/utils/weather.ts';

const today = '2026-12-28';
const dates = Array.from({ length: 7 }, (_, i) => calendarDay(today, i).key);
const hours = dates.flatMap((day) =>
  Array.from({ length: 24 }, (_, i) => day + 'T' + minutesToTime(i * 60)),
);

function forecast() {
  return {
    current: {
      time: hours[0],
      temperature_2m: 0,
      apparent_temperature: -2.8,
      weather_code: 71,
      relative_humidity_2m: 80,
      is_day: 0,
      wind_speed_10m: 2.5,
    },
    hourly: {
      time: hours,
      temperature_2m: hours.map(() => 0),
      weather_code: hours.map(() => 3),
      is_day: hours.map(() => 0),
      precipitation_probability: hours.map(() => null),
    },
    daily: {
      time: dates,
      sunrise: dates.map((d) => d + 'T07:25'),
      sunset: dates.map((d) => d + 'T15:55'),
      temperature_2m_min: dates.map(() => -2),
      temperature_2m_max: dates.map(() => 1),
      weather_code: dates.map(() => 3),
      precipitation_probability_max: dates.map(() => 0),
    },
  };
}

test('reads a week across the new year and preserves zeros and missing observations in the saved copy', () => {
  const data = forecast();
  assert.deepEqual(parseWeather(parseWeather(data)), data);
  assert.equal(degrees(0), '0°');
  assert.equal(degrees(-0.3), '0°');
  assert.equal(degrees(-2.8), '−3°');
  assert.equal(degrees(null), '—');
});
test('starts the 24 hours at the current Kyiv hour across midnight', () => {
  const items = nextHours(hours, today, 1439);
  assert.equal(items.length, 24);
  assert.deepEqual(items[0], { time: '2026-12-28T23:00', index: 23 });
  assert.equal(items[1].time, '2026-12-29T00:00');
  assert.equal(items.at(-1).time, '2026-12-29T22:00');
  assert.deepEqual(nextHours(hours, '2027-01-10', 0), []);
});
test('invalid dates, misaligned columns and impossible percentages are rejected', () => {
  const data = forecast();
  data.current.time = '2026-13-99T12:00';
  assert.throws(() => parseWeather(data));
  data.current.time = hours[0];
  data.daily.precipitation_probability_max[2] = 101;
  assert.throws(() => parseWeather(data));
  data.daily.precipitation_probability_max[2] = null;
  data.hourly.temperature_2m.pop();
  assert.throws(() => parseWeather(data));
});
test('distinguishes WMO conditions and avoids guessing missing or new codes', () => {
  for (const [code, kind] of [
    [0, 'clear'],
    [2, 'partly'],
    [3, 'cloud'],
    [48, 'fog'],
    [67, 'rain'],
    [85, 'snow'],
    [99, 'storm'],
    [null, 'unknown'],
    [120, 'unknown'],
  ])
    assert.equal(condition(code).kind, kind);
});
