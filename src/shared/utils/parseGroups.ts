import * as z from 'zod/mini';
import {
  isGroup,
  type DsoId,
  type Group,
  type OutageInterval,
  type PlannedOutageGroup,
  type PlannedOutagesResponse,
  type ProbableOutagesResponse,
  type SlotType,
} from '../types/svitlo.types.ts';
import { scheduleDate } from './time.ts';

export class InvalidScheduleError extends Error {
  constructor() {
    super('Не вдалося прочитати графік.');
  }
}

const slotType = z.pipe(
  z.string().check(z.minLength(1)),
  z.transform((type): SlotType => {
    if (type === 'NotPlanned' || type === 'Definite' || type === 'Possible')
      return type;
    return 'Unknown';
  }),
);

const slots = z
  .array(
    z.object({
      start: z.int().check(z.gte(0)),
      end: z.int().check(z.lte(1440)),
      type: slotType,
    }),
  )
  .check(
    z.refine((list) =>
      list.every(
        ({ start, end }, i) =>
          start < end && (i === 0 || start >= list[i - 1].end),
      ),
    ),
  );

function validDate(value: string) {
  if (
    !/^\d{4}-\d\d-\d\d(?:T|$)/.test(value) ||
    !Number.isFinite(Date.parse(value))
  )
    return false;
  // Date.parse can silently roll a nonexistent day into the following month.
  const date = value.slice(0, 10);
  return new Date(date).toISOString().startsWith(date);
}

const schedule = z.object({
  slots,
  date: z.string().check(z.refine(validDate)),
  status: z.string().check(z.minLength(1)),
});

const planned = z
  .object({
    today: z.nullish(schedule),
    tomorrow: z.nullish(schedule),
    updatedOn: z.nullish(z.string()),
  })
  .check(z.refine((group) => Boolean(group.today || group.tomorrow)));

const weekday = z.optional(slots);
const probable = z.object({
  slots: z
    .object({
      0: weekday,
      1: weekday,
      2: weekday,
      3: weekday,
      4: weekday,
      5: weekday,
      6: weekday,
    })
    .check(z.refine((days) => Object.values(days).some(Array.isArray))),
});

function parseGroups<T>(
  data: unknown,
  schema: z.ZodMiniType<T>,
): Record<Group, T> {
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw new InvalidScheduleError();
  const groups: Record<Group, T> = {};
  for (const [key, value] of Object.entries(data)) {
    if (!isGroup(key)) continue;
    const parsed = schema.safeParse(value);
    if (!parsed.success) throw new InvalidScheduleError();
    groups[key] = parsed.data;
  }
  if (!Object.keys(groups).length) throw new InvalidScheduleError();
  return groups;
}

export function parsePlanned(data: unknown): PlannedOutagesResponse {
  return parseGroups(data, planned);
}

export function parseProbable(
  data: unknown,
  dsoId: DsoId,
): ProbableOutagesResponse {
  const response = data as ProbableOutagesResponse | null;
  const groups = parseGroups(response?.[3]?.dsos?.[dsoId]?.groups, probable);
  return { 3: { dsos: { [dsoId]: { groups } } } };
}

const compareGroup = new Intl.Collator('uk-UA', { numeric: true });

export function availableGroups(
  planned: PlannedOutagesResponse | undefined,
  probable: ProbableOutagesResponse | undefined,
  dsoId: DsoId,
) {
  const groups = new Set([
    ...Object.keys(planned ?? {}),
    ...Object.keys(probable?.[3].dsos[dsoId]?.groups ?? {}),
  ]);
  return Array.from(groups).filter(isGroup).sort(compareGroup.compare);
}

export function scheduleForDate(
  group: PlannedOutageGroup | undefined,
  key: string,
) {
  // At midnight a still cached "tomorrow" can already be today's schedule.
  return [group?.today, group?.tomorrow].find(
    (day) => day && scheduleDate(day.date) === key,
  );
}

export function withGaps(slots: OutageInterval[]): OutageInterval[] {
  if (!slots.length) return [];
  const result: OutageInterval[] = [];
  let minute = 0;
  for (const slot of slots) {
    if (slot.start > minute)
      result.push({ start: minute, end: slot.start, type: 'Unknown' });
    const previous = result.at(-1);
    if (previous?.type === slot.type) previous.end = slot.end;
    else result.push({ ...slot });
    minute = slot.end;
  }
  if (minute < 1440) result.push({ start: minute, end: 1440, type: 'Unknown' });
  return result;
}
