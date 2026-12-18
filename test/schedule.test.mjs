import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isDay,
  isGroup,
  isProvider,
} from '../src/shared/types/svitlo.types.ts';
import {
  availableGroups,
  InvalidScheduleError,
  parsePlanned,
  parseProbable,
  scheduleForDate,
  withGaps,
} from '../src/shared/utils/parseGroups.ts';
import { currentInterval, daySchedule } from '../src/shared/utils/schedule.ts';
import {
  calendarDay,
  duration,
  formatUpdate,
  kyivTime,
  minutesToTime,
  minutesUntil,
  scheduleDate,
} from '../src/shared/utils/time.ts';

const slots = [
  { start: 0, end: 150, type: 'NotPlanned' },
  { start: 150, end: 570, type: 'Definite' },
  { start: 570, end: 1440, type: 'NotPlanned' },
];
const today = {
  date: '2026-12-18T00:00:00+02:00',
  slots,
  status: 'ScheduleApplies',
};
const tomorrow = {
  date: '2026-12-19T00:00:00+02:00',
  slots: [],
  status: 'WaitingForSchedule',
};
const group = { today, tomorrow, updatedOn: '2026-12-18T12:45:06+00:00' };
const weekly = { slots: { 0: [], 4: slots, 6: [] } };

test('numeric ordering, extra keys and groups published only in the forecast', () => {
  const plan = parsePlanned({ 17.1: group, 2.1: group, 10.1: group, info: {} });
  const groups = { 2.1: weekly, 19.3: weekly };
  const forecast = parseProbable({ 3: { dsos: { 301: { groups } } } }, 301);
  assert.deepEqual(availableGroups(plan, forecast, 301), [
    '2.1',
    '10.1',
    '17.1',
    '19.3',
  ]);
  assert.deepEqual(availableGroups(undefined, forecast, 303), []);
  assert.deepEqual(availableGroups(plan, undefined, 301), [
    '2.1',
    '10.1',
    '17.1',
  ]);
});

test('URL selections are restricted to valid providers, days and group numbers', () => {
  assert.ok(isGroup('17.1') && isGroup('6.2') && isGroup('123.11'));
  for (const key of ['__proto__', '17', null, '1.2z', '1.2.1', '1e2.1'])
    assert.equal(isGroup(key), false);
  assert.ok(isProvider('dtek') && isProvider('tsek') && !isProvider('other'));
  assert.ok(isDay('tomorrow') && isDay('today') && !isDay('yesterday'));
});

test('invalid payloads and the wrong DSO cannot become an empty successful schedule', () => {
  for (const value of [null, {}, [], 'upstream maintenance', { 17.1: {} }]) {
    assert.throws(() => parsePlanned(value), InvalidScheduleError);
    assert.throws(() => parseProbable(value, 301), InvalidScheduleError);
  }
  assert.throws(
    () =>
      parseProbable({ 3: { dsos: { 303: { groups: { 1.2: weekly } } } } }, 301),
    InvalidScheduleError,
  );
});

test('rejects invalid dates, non-numeric minutes, overlaps and non-positive ranges', () => {
  const invalid = [
    { date: 'invalid' },
    { date: '2026-02-31T00:00:00+02:00' },
    { date: '12/18/2026' },
    { slots: null },
    { slots: [{ ...slots[0], start: -1 }] },
    { slots: [{ ...slots[0], end: 1441 }] },
    { slots: [{ ...slots[0], start: '10' }] },
    { slots: [{ ...slots[0], end: 0 }] },
    { slots: [{ ...slots[0], end: 30.5 }] },
    { slots: [slots[0], { ...slots[1], start: 149 }] },
  ];
  for (const patch of invalid) {
    assert.throws(
      () => parsePlanned({ 17.1: { today: { ...today, ...patch } } }),
      InvalidScheduleError,
    );
  }
});

test('keeps weekday schedules when extra metadata is published', () => {
  const groups = {
    17.1: { slots: { 4: slots, updatedOn: group.updatedOn }, revision: 4 },
  };
  const forecast = parseProbable({ 3: { dsos: { 301: { groups } } } }, 301);
  assert.deepEqual(forecast[3].dsos[301].groups['17.1'].slots, { 4: slots });
  delete groups['17.1'].slots[4];
  assert.throws(
    () => parseProbable({ 3: { dsos: { 301: { groups } } } }, 301),
    InvalidScheduleError,
  );
});

test('absent, unknown, provisional and emergency schedules never produce a current interval', () => {
  assert.equal(daySchedule().state, 'missing');
  assert.equal(daySchedule({ ...today, slots: [] }).state, 'empty');
  assert.equal(daySchedule(tomorrow).state, 'waiting');
  for (const status of [
    'EmergencyShutdowns',
    'WaitingForSchedule',
    'NewStatus',
  ]) {
    const plan = daySchedule({ ...today, status });
    assert.equal(currentInterval(plan, 180), null);
    assert.equal(plan.slots.length, status === 'WaitingForSchedule' ? 3 : 0);
  }
});

test('NoOutages is explicit and cannot override a conflicting outage', () => {
  const allDay = daySchedule({ ...today, slots: [], status: 'NoOutages' });
  assert.deepEqual(allDay.slots, [{ start: 0, end: 1440, type: 'NotPlanned' }]);
  assert.equal(daySchedule({ ...today, status: 'NoOutages' }).state, 'unknown');
});

test('gaps and unfamiliar slot types never become planned availability', () => {
  const entries = [
    { start: 120, end: 180, type: 'Other' },
    { start: 180, end: 360, type: 'Possible' },
  ];
  const plan = parsePlanned({ 17.1: { today: { ...today, slots: entries } } });
  const schedule = daySchedule(plan['17.1'].today);
  assert.equal(currentInterval(schedule, 90), null);
  assert.equal(currentInterval(schedule, 170), null);
  assert.equal(currentInterval(schedule, 180).slot.type, 'Possible');
  assert.equal(currentInterval(schedule, 360), null);
  assert.equal(
    schedule.slots.reduce((total, item) => total + item.end - item.start, 0),
    1440,
  );
});

test('adjacent identical slots are merged without changing the API response', () => {
  const split = [
    { ...slots[0], end: 60 },
    { ...slots[0], start: 60 },
    ...slots.slice(1),
  ];
  assert.deepEqual(withGaps(split), slots);
  assert.equal(split[0].end, 60);
});

test('exact boundaries, the next transition and end of day', () => {
  const plan = daySchedule(today);
  assert.equal(currentInterval(plan, 149).slot.type, 'NotPlanned');
  assert.equal(currentInterval(plan, 150).slot.type, 'Definite');
  assert.equal(currentInterval(plan, 150).next.start, 570);
  assert.equal(currentInterval(plan, 1439).next, undefined);
  assert.equal(currentInterval(plan, 1440), null);
  assert.equal(minutesToTime(0), '00:00');
  assert.equal(minutesToTime(1440), '24:00');
  assert.equal(duration(390), '6 год 30 хв');
  assert.equal(duration(15), '15 хв');
});

test('Kyiv clock and publication time are independent of the device zone', () => {
  assert.deepEqual(kyivTime(new Date('2026-12-18T21:59:59Z')), {
    date: '2026-12-18',
    minute: 1439,
  });
  assert.deepEqual(kyivTime(new Date('2026-12-18T22:00:00Z')), {
    date: '2026-12-19',
    minute: 0,
  });
  assert.equal(formatUpdate(group.updatedOn, '2026-12-18'), '14:45');
  assert.equal(formatUpdate('not a date', '2026-12-18'), null);
});

test('the API uses Monday 0 through Sunday 6, including week and year rollovers', () => {
  assert.equal(calendarDay('2026-12-18').weekday, 4);
  assert.equal(calendarDay('2026-12-20').weekday, 6);
  assert.equal(calendarDay('2026-12-20', 1).weekday, 0);
  assert.equal(calendarDay('2026-12-31', 1).key, '2027-01-01');
  assert.equal(calendarDay('2026-03-29', 1).key, '2026-03-30');
});

test('reused responses after midnight match by local date and never reuse yesterday as today', () => {
  assert.equal(scheduleForDate(group, '2026-12-19'), tomorrow);
  assert.equal(scheduleForDate(group, '2026-12-20'), undefined);
  assert.equal(scheduleForDate({ today: null }, '2026-12-18'), undefined);
  const utc = { today: { ...today, date: '2026-12-17T22:00:00Z' } };
  assert.equal(scheduleForDate(utc, '2026-12-18'), utc.today);
});

test('cross-midnight countdown requires a confirmed, uninterrupted next day', () => {
  const late = daySchedule({
    ...today,
    slots: [{ start: 0, end: 1440, type: 'Definite' }],
  });
  const early = daySchedule({
    ...today,
    slots: [
      { start: 0, end: 300, type: 'Definite' },
      { start: 300, end: 1440, type: 'NotPlanned' },
    ],
  });
  const current = currentInterval(late, 1410, early);
  assert.equal(current.nextDay, true);
  assert.equal(current.next.start, 300);
  assert.equal(
    minutesUntil(
      new Date('2026-12-18T21:30:00Z'),
      current.next.start,
      current.nextDay,
    ),
    330,
  );
  assert.equal(
    currentInterval(late, 1410, daySchedule(tomorrow)).next,
    undefined,
  );
  assert.equal(currentInterval(late, 1410, daySchedule(today)).next.start, 0);
  const gap = daySchedule({ ...today, slots: [slots[2]] });
  assert.equal(currentInterval(late, 1410, gap).next, undefined);
});

test('countdowns follow clock changes in Kyiv and skip nonexistent wall times', () => {
  const spring = new Date('2026-03-29T00:30:00Z');
  assert.equal(minutesUntil(spring, 270, false), 60);
  assert.equal(minutesUntil(spring, 210, false), null);
  const fall = new Date('2026-10-25T00:30:00Z');
  assert.equal(minutesUntil(fall, 270, false), 120);
  assert.equal(minutesUntil(new Date('2026-10-25T01:30:00Z'), 270, false), 60);
  assert.equal(scheduleDate('2026-12-18T00:00:00'), '2026-12-18');
});
