import type {
  OutageInterval,
  PlannedOutageSchedule,
} from '../types/svitlo.types.ts';
import { withGaps } from './parseGroups.ts';

type State =
  | 'ready'
  | 'waiting'
  | 'emergency'
  | 'unknown'
  | 'empty'
  | 'missing';

export interface DaySchedule {
  state: State;
  slots: OutageInterval[];
}

export function daySchedule(day?: PlannedOutageSchedule | null): DaySchedule {
  if (!day) return { state: 'missing', slots: [] };
  switch (day.status) {
    case 'ScheduleApplies':
      return {
        state: day.slots.length ? 'ready' : 'empty',
        slots: withGaps(day.slots),
      };
    case 'NoOutages':
      if (day.slots.some((slot) => slot.type !== 'NotPlanned'))
        return { state: 'unknown', slots: [] };
      return {
        state: 'ready',
        slots: [{ start: 0, end: 1440, type: 'NotPlanned' }],
      };
    case 'WaitingForSchedule':
      return { state: 'waiting', slots: withGaps(day.slots) };
    case 'EmergencyShutdowns':
      return { state: 'emergency', slots: [] };
    default:
      return { state: 'unknown', slots: [] };
  }
}

export function currentInterval(
  schedule: DaySchedule,
  minute: number,
  tomorrow?: DaySchedule,
) {
  if (schedule.state !== 'ready') return null;
  const index = schedule.slots.findIndex(
    ({ start, end }) => start <= minute && minute < end,
  );
  const slot = schedule.slots[index];
  if (!slot || slot.type === 'Unknown') return null;
  const next = schedule.slots[index + 1];
  if (!next && tomorrow?.state === 'ready') {
    const change = tomorrow.slots.find((period) => period.type !== slot.type);
    if (change && change.type !== 'Unknown')
      return { slot, next: change, nextDay: true };
  }
  return { slot, next, nextDay: false };
}
