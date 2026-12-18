import { useEffect, useState } from 'react';
import { kyivTime } from '@/shared/utils/time';

export function useKyivClock() {
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    let timer: number;
    function tick() {
      window.clearTimeout(timer);
      const now = new Date();
      setClock(now);
      timer = window.setTimeout(tick, 60_000 - (now.getTime() % 60_000));
    }
    function resume() {
      if (!document.hidden) tick();
    }

    tick();
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('pageshow', resume);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('pageshow', resume);
    };
  }, []);
  return { ...kyivTime(clock), now: clock };
}
