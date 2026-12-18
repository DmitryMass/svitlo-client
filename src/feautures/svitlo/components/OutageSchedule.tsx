import {
  CalendarClock,
  Check,
  Clock3,
  ExternalLink,
  Info,
  MapPin,
  RefreshCw,
  TriangleAlert,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { operators } from '@/shared/types/svitlo.types';
import { availableGroups, scheduleForDate } from '@/shared/utils/parseGroups';
import { daySchedule, type DaySchedule } from '@/shared/utils/schedule';
import { calendarDay, formatUpdate } from '@/shared/utils/time';
import { useKyivClock } from '../hooks/useKyivClock';
import { useOutages } from '../hooks/useOutages';
import { useSaveSelection, useSvitloParams } from '../hooks/useSvitloParams';
import { CurrentStatus } from './CurrentStatus';
import { DaySelector } from './DaySelector';
import { FeedNotice, ScheduleSkeleton } from './FeedNotice';
import { Forecast } from './Forecast';
import { GroupSelector } from './GroupSelector';
import { OutageTable } from './OutageTable';
import { ProviderSelector } from './ProviderSelector';
import { ThemePicker } from './ThemePicker';
import { WeatherCard } from './WeatherCard';

function PlanNotice({
  schedule,
  tomorrow,
}: {
  schedule: DaySchedule;
  tomorrow: boolean;
}) {
  const { state, slots } = schedule;
  if (state === 'ready') return null;
  const messages = {
    waiting: slots.length
      ? 'Це попередній графік. Оператор ще не підтвердив години.'
      : `Графік на ${tomorrow ? 'завтра' : 'сьогодні'} ще не опубліковано.`,
    missing: 'Для цієї групи на обрану дату немає графіка.',
    emergency: 'Діють аварійні відключення. Час відновлення світла невідомий.',
    unknown:
      'Оператор не підтвердив статус графіка. Перевірте оновлення пізніше.',
    empty: 'Оператор не вказав години. Це не виключає відключень.',
  };
  const Icon =
    state === 'emergency'
      ? TriangleAlert
      : state === 'waiting'
        ? CalendarClock
        : Info;
  return (
    <div className="plan-notice" data-state={state} role="status">
      <Icon aria-hidden size={22} />
      <p>{messages[state]}</p>
    </div>
  );
}

function RefreshButton({
  online,
  planned,
  probable,
}: ReturnType<typeof useOutages>) {
  const [complete, setComplete] = useState(false);
  const busy = planned.isFetching || probable.isFetching;

  useEffect(() => {
    if (!complete) return;
    const clear = window.setTimeout(() => setComplete(false), 1800);
    return () => window.clearTimeout(clear);
  }, [complete]);

  const Icon = complete && !busy ? Check : RefreshCw;
  return (
    <button
      type="button"
      aria-label="Оновити графіки"
      title="Оновити графіки"
      className="refresh icon-button"
      disabled={busy || !online || !!planned.retryIn || !!probable.retryIn}
      onClick={async () => {
        setComplete(false);
        const results = await Promise.all([
          planned.refresh(),
          probable.refresh(),
        ]);
        setComplete(results.every(Boolean));
      }}
    >
      <Icon aria-hidden size={19} className={busy ? 'rotating' : undefined} />
      <span className="sr-only" role="status">
        {busy ? 'Оновлюємо дані…' : complete ? 'Дані оновлено' : ''}
      </span>
    </button>
  );
}

export function OutageSchedule() {
  const { provider, group, day, setProvider, setGroup, setDay } =
    useSvitloParams();
  const { date, minute, now } = useKyivClock();
  const dsoId = operators[provider];
  const feeds = useOutages(dsoId, date, now.getTime());
  const { planned, probable, online } = feeds;
  const noData =
    !planned.data &&
    !probable.data &&
    !planned.isLoading &&
    !probable.isLoading;
  const warning = noData
    ? {
        ...planned,
        retryIn: Math.max(planned.retryIn, probable.retryIn),
        error: probable.retryIn ? probable.error : planned.error,
        isFetching: planned.isFetching || probable.isFetching,
        refresh: () => {
          void planned.refresh();
          void probable.refresh();
        },
      }
    : planned;

  const groups = availableGroups(planned.data, probable.data, dsoId);
  const available = groups.includes(group);
  const missing = !available && !!planned.data && !!probable.data;
  useSaveSelection(provider, group, day, available);

  const groupPlan = planned.data?.[group];
  const current = daySchedule(scheduleForDate(groupPlan, date));
  const tomorrow = day === 'tomorrow';
  const nextDay = daySchedule(
    scheduleForDate(groupPlan, calendarDay(date, 1).key),
  );
  const selected = tomorrow ? nextDay : current;
  const updated = formatUpdate(groupPlan?.updatedOn, date);
  const [wide] = useState(
    () => window.matchMedia('(min-width: 900px)').matches,
  );

  return (
    <div className="page">
      <a className="skip-link" href="#schedule">
        До графіка
      </a>
      <header className="app-header">
        <div className="brand">
          <img src="/favicon.svg" width="36" height="36" alt="" />
          <h1>Світло</h1>
          <span className="city">
            <MapPin aria-hidden size={16} />
            Дніпро
          </span>
        </div>
        <div className="filters">
          <ProviderSelector value={provider} onValueChange={setProvider} />
          <GroupSelector
            value={group}
            provider={provider}
            onValueChange={setGroup}
            groups={groups}
            missing={missing}
          />
        </div>
        <div className="header-actions">
          <ThemePicker />
          <RefreshButton key={provider} {...feeds} />
        </div>
      </header>

      <main className="dashboard">
        <CurrentStatus
          now={now}
          minute={minute}
          schedule={current}
          tomorrow={nextDay}
          missing={missing}
          loading={planned.isLoading}
          failed={!!planned.error}
          offline={!online}
          saved={planned.isCopy}
        />
        <section
          id="schedule"
          className="plan surface"
          aria-labelledby="plan-heading"
        >
          <h2 id="plan-heading">Графік відключень</h2>
          <DaySelector today={date} value={day} onValueChange={setDay} />
          {!planned.isLoading && (
            <FeedNotice online={online} today={date} feed={warning} />
          )}
          {planned.isLoading ? (
            <ScheduleSkeleton />
          ) : missing ? (
            <p role="status" className="plan-notice">
              Групи {group} немає у списку{' '}
              {provider === 'dtek' ? 'ДТЕК' : 'ЦЕК'}. Оберіть іншу групу вгорі.
            </p>
          ) : planned.data ? (
            <>
              <PlanNotice schedule={selected} tomorrow={tomorrow} />
              {selected.slots.length > 0 && (
                <OutageTable
                  key={`${date}-${provider}-${group}-${day}`}
                  slots={selected.slots}
                  minute={
                    !tomorrow && selected.state === 'ready' ? minute : undefined
                  }
                />
              )}
              {updated && (
                <p className="updated">
                  <Clock3 size={14} aria-hidden />
                  Оновлено оператором{' '}
                  <time dateTime={groupPlan?.updatedOn ?? undefined}>
                    {updated}
                  </time>
                </p>
              )}
            </>
          ) : null}
        </section>
        {!missing && !noData && (
          <Forecast
            key={`${date}-${day}`}
            feed={probable}
            online={online}
            day={day}
            today={date}
            group={group}
            dsoId={dsoId}
            show={
              selected.state !== 'emergency' &&
              (wide ||
                (!planned.isLoading &&
                  selected.state !== 'ready' &&
                  !!probable.data))
            }
          />
        )}
        <WeatherCard
          today={date}
          minute={minute}
          now={now.getTime()}
          online={online}
          wide={wide}
        />
      </main>
      <footer>
        <span>Київський час</span>
        <a
          href="https://static.yasno.ua/dnipro/outages"
          target="_blank"
          rel="noopener noreferrer"
        >
          Графіки — YASNO <ExternalLink size={13} aria-hidden />
        </a>
      </footer>
    </div>
  );
}
