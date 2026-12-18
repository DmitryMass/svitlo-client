import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  isDay,
  isGroup,
  isProvider,
  type Day,
  type Group,
  type Provider,
} from '@/shared/types/svitlo.types';
import {
  savedDay,
  savedGroup,
  savedProvider,
  savePreferences,
} from '@/shared/utils/localStorage';

export function useSvitloParams() {
  const [params, setParams] = useSearchParams();
  const urlProvider = params.get('provider');
  const urlGroup = params.get('group');
  const urlDay = params.get('day');

  const provider = isProvider(urlProvider)
    ? urlProvider
    : (savedProvider() ?? 'dtek');
  const group = isGroup(urlGroup) ? urlGroup : (savedGroup(provider) ?? '1.1');
  const day = isDay(urlDay) ? urlDay : (savedDay() ?? 'today');

  useEffect(() => {
    if (urlProvider === provider && urlGroup === group && urlDay === day)
      return;
    const normalized = new URLSearchParams(params);
    normalized.set('provider', provider);
    normalized.set('group', group);
    normalized.set('day', day);
    setParams(normalized, { replace: true });
  }, [provider, day, group, urlProvider, urlGroup, urlDay, params, setParams]);

  function select(
    changes: Partial<{ provider: Provider; group: Group; day: Day }>,
  ) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) next.set(key, value);
    setParams(next);
  }

  return {
    provider,
    group,
    day,
    setProvider: (next: Provider) => {
      if (next !== provider)
        select({ provider: next, group: savedGroup(next) ?? '1.1' });
    },
    setGroup: (next: Group) => {
      if (next !== group) select({ group: next });
    },
    setDay: (next: Day) => {
      if (next !== day) select({ day: next });
    },
  };
}

export function useSaveSelection(
  provider: Provider,
  group: Group,
  day: Day,
  valid: boolean,
) {
  useEffect(() => {
    if (valid) savePreferences(provider, group, day);
  }, [provider, group, day, valid]);
}
