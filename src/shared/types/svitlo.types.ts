export const operators = { dtek: 301, tsek: 303 } as const;
export type Provider = keyof typeof operators;
export type DsoId = (typeof operators)[Provider];
export type Group = `${number}.${number}`;
export type Day = 'today' | 'tomorrow';

export const isProvider = (value: unknown): value is Provider =>
  value === 'dtek' || value === 'tsek';

export const isGroup = (value: unknown): value is Group =>
  typeof value === 'string' && /^\d+\.\d+$/.test(value);

export const isDay = (value: unknown): value is Day =>
  value === 'today' || value === 'tomorrow';

export type SlotType = 'Definite' | 'NotPlanned' | 'Possible' | 'Unknown';

export interface OutageInterval {
  start: number;
  end: number;
  type: SlotType;
}

export interface PlannedOutageSchedule {
  slots: OutageInterval[];
  date: string;
  status: string;
}

export interface PlannedOutageGroup {
  today?: PlannedOutageSchedule | null;
  tomorrow?: PlannedOutageSchedule | null;
  updatedOn?: string | null;
}

export type PlannedOutagesResponse = Record<Group, PlannedOutageGroup>;

export interface ProbableOutageGroup {
  // Keys "0" through "6" represent Monday through Sunday.
  slots: Record<string, OutageInterval[]>;
}

export type ProbableGroups = Record<Group, ProbableOutageGroup>;

export interface ProbableOutagesResponse {
  3: { dsos: Partial<Record<DsoId, { groups: ProbableGroups }>> };
}
