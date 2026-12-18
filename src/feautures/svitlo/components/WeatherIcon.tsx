import { condition } from '@/shared/utils/weather';

export function WeatherPaint() {
  return (
    <svg className="weather-paint" width="0" height="0" aria-hidden>
      <defs>
        <linearGradient id="wx-cloud" x1="0" y1="0" x2=".4" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".55" stopColor="#edf6ff" />
          <stop offset="1" stopColor="#a5bfee" />
        </linearGradient>
        <linearGradient id="wx-sun" x2=".3" y2="1">
          <stop stopColor="#ffef96" />
          <stop offset="1" stopColor="#ffab20" />
        </linearGradient>
        <linearGradient id="wx-moon" x2=".3" y2="1">
          <stop stopColor="#fffbe4" />
          <stop offset="1" stopColor="#ffcf79" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function WeatherIcon({
  code,
  day,
  hero = false,
}: {
  code: number | null;
  day: boolean;
  hero?: boolean;
}) {
  const { kind, label } = condition(code);
  const clear = kind === 'clear';
  const sky = clear || kind === 'partly';
  const wet = ['rain', 'snow', 'storm', 'fog'].includes(kind);
  return (
    <svg
      viewBox="0 0 80 72"
      className="weather-icon"
      role={hero ? undefined : 'img'}
      aria-hidden={hero || undefined}
      aria-label={hero ? undefined : label}
    >
      {!hero && <title>{label}</title>}
      {sky && (
        <g
          transform={clear ? 'translate(40 36)' : 'translate(28 26) scale(.81)'}
        >
          {day ? (
            <>
              <circle r="21" fill="url(#wx-sun)" />
              <path
                d="M0-27v-5 M0 27v5 M27 0h5 M-27 0h-5 M19-19l4-4 M19 19l4 4 M-19-19l-4-4 M-19 19l-4 4"
                fill="none"
                stroke="#ffbf3e"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <path
                d="M-5-25A26 26 0 1 0 25 6 24 24 0 0 1-5-25"
                fill="url(#wx-moon)"
              />
              <path d="M13-25l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="#ffdf8c" />
            </>
          )}
        </g>
      )}
      {kind === 'unknown' ? (
        <path
          d="M29 36h22"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      ) : (
        !clear && (
          <g
            transform={
              wet
                ? 'translate(0 -9)'
                : sky
                  ? 'translate(12 13) scale(.85)'
                  : undefined
            }
          >
            {!sky && (
              <path
                fill="#8aa7db"
                d="M23 41a14 14 0 0 1 12-21 17 17 0 0 1 31 8 10 10 0 0 1-1 20H24z"
              />
            )}
            <g className="weather-cloud">
              <path
                d="M20 57a14 14 0 1 1 0-28 20 20 0 0 1 38 5 11.5 11.5 0 0 1 2 23Z"
                fill="url(#wx-cloud)"
              />
              <path
                d="M9 41q3-11 13-10 5-15 19-14"
                fill="none"
                stroke="#fff"
                strokeOpacity=".7"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>
          </g>
        )
      )}
      {kind === 'rain' && (
        <path
          className="weather-fall"
          d="M26 54l-4 8 M42 55l-4 9 M58 54l-4 8"
          stroke="#51afff"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
      {kind === 'snow' && (
        <g className="weather-fall" fill="#80beff">
          <circle cx="25" cy="55" r="3.6" />
          <circle cx="40" cy="61" r="3.6" />
          <circle cx="55" cy="55" r="3.6" />
        </g>
      )}
      {kind === 'fog' && (
        <path
          d="M10 54h48 M25 63h45"
          stroke="#94b1d8"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
      {kind === 'storm' && (
        <path fill="#ffc33b" d="M40 36h13L42 49h9L30 70l6-16h-9z" />
      )}
    </svg>
  );
}
