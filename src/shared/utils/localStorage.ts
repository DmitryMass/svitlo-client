import {
  isDay,
  isGroup,
  isProvider,
  type Day,
  type Group,
  type Provider,
} from '../types/svitlo.types.ts';

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function savedProvider(): Provider | null {
  const provider = read('svitlo_provider');
  return isProvider(provider) ? provider : null;
}

export function savedGroup(provider: Provider): Group | null {
  const group = read(`svitlo_group_${provider}`);
  if (isGroup(group)) return group;

  // Older installations had one group, attached to the last operator.
  const legacy = read('svitlo_group');
  return (savedProvider() ?? 'dtek') === provider && isGroup(legacy)
    ? legacy
    : null;
}

export function savedDay(): Day | null {
  const day = read('svitlo_day');
  return isDay(day) ? day : null;
}

export function savePreferences(provider: Provider, group: Group, day: Day) {
  try {
    const previous = savedProvider() ?? 'dtek';
    if (previous !== provider) {
      const oldGroup = savedGroup(previous);
      if (oldGroup) localStorage.setItem(`svitlo_group_${previous}`, oldGroup);
    }
    localStorage.setItem(`svitlo_group_${provider}`, group);
    localStorage.setItem('svitlo_group', group);
    localStorage.setItem('svitlo_provider', provider);
    localStorage.setItem('svitlo_day', day);
  } catch {
    // The URL still holds the selection when device storage is disabled.
  }
}
