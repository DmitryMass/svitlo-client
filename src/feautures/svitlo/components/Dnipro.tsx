import type { SlotType } from '@/shared/types/svitlo.types';

// The sky illustrates the schedule. Unconfirmed hours have a neutral sky.
export function Dnipro({ tone }: { tone: SlotType }) {
  return (
    <svg
      className="dnipro"
      viewBox="0 0 400 200"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="glow">
          <stop stopColor="var(--glow)" stopOpacity=".9" />
          <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#fff9bd" />
          <stop offset="1" stopColor="#ffd469" />
        </linearGradient>
        <linearGradient id="river" x2=".15" y2="1">
          <stop stopColor="var(--water)" />
          <stop offset="1" stopColor="var(--shore)" />
        </linearGradient>
        <linearGradient id="fade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".45" stopColor="white" stopOpacity=".3" />
          <stop offset=".74" stopColor="white" />
        </linearGradient>
        <mask id="shore-fade">
          <path fill="url(#fade)" d="M0 0h400v200H0z" />
        </mask>
        <pattern
          id="windows"
          width="4"
          height="6"
          patternUnits="userSpaceOnUse"
        >
          <path fill="var(--window)" opacity=".46" d="M0 0h2v2H0z" />
        </pattern>
        <g id="tower">
          <path d="M1 12 4 6h3V3h8v3h3l3 6v61H1z" fill="var(--city)" />
          <path d="M1 12h7V6H4zm0 1h7v59H1z" fill="var(--highlight)" />
          <path d="M9 11h10v58H9z" fill="url(#windows)" />
          <path
            d="M4 8h13M7 5h8M7 2h6"
            stroke="var(--highlight)"
            strokeWidth="1.4"
          />
          <path d="M10 3V0" stroke="var(--city)" />
          <path
            d="M10 17h2m2 3h2m-6 6h2m2 9h2m-2 11h2m-6 3h2"
            stroke="var(--lit)"
            strokeWidth="1.5"
          />
        </g>
      </defs>

      <circle
        cx="310"
        cy="51"
        r={tone === 'Definite' || tone === 'NotPlanned' ? 84 : 51}
        fill="url(#glow)"
      />
      {tone === 'Definite' ? (
        <>
          <path
            fill="#fff5cf"
            d="M316 27a24 24 0 1 0 18 35 24 24 0 0 1-18-35"
          />
          <g fill="#fff8d8">
            <path d="m260 27 1.1 4 3.9 1-3.9 1-1.1 4-1-4-4-1 4-1zM363 47l1.4 5.5L370 54l-5.6 1.4L363 61l-1.4-5.6L356 54l5.6-1.5z" />
            <circle cx="283" cy="14" r="1.4" />
            <circle cx="259" cy="58" r="1.5" />
            <circle cx="278" cy="71" r="1" />
            <circle cx="338" cy="20" r="1" />
            <circle cx="379" cy="26" r="1.5" />
            <circle cx="239" cy="11" r=".8" />
            <circle cx="331" cy="82" r="1.2" />
          </g>
        </>
      ) : tone === 'Unknown' || tone === 'Possible' ? (
        <g>
          <path
            fill="#eef3ff"
            opacity=".7"
            d="M303 42q4-8 14-7c5-12 27-14 34-3 6-3 18 0 21 10z"
          />
          <path
            fill="#fcfbff"
            d="M249 65c4-5 9-8 16-7 4-8 12-11 19-8 11-20 41-15 43 6 7-3 18 0 21 9z"
          />
          <path
            fill="#cad9f8"
            d="M254 65c7-1 17-7 26-4 11-6 18-6 26-2 4-2 14-4 22 2l12 4z"
          />
          <path
            stroke="#fff"
            strokeLinecap="round"
            strokeWidth="2"
            d="M284 71h40m-22 5h12m-49-41h17m-35 7h20"
          />
        </g>
      ) : (
        <>
          <circle cx="310" cy="51" r="35" fill="#fffdf1" opacity=".17" />
          <circle cx="310" cy="51" r="28" fill="#fffdf1" opacity=".32" />
          <circle cx="310" cy="51" r="22" fill="url(#sun)" />
          <path
            d="M242 50q5-1 8 4 3-6 10-7m6 12q4 0 6 3 2-4 7-5M228 65q3 0 5 2 1-3 5-3"
            stroke="var(--city)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}

      <g mask="url(#shore-fade)">
        <g fill="var(--cloud)">
          <path
            opacity=".65"
            d="M221 91c9-5 17-5 23-4q9-11 24-6c11-17 34-13 39 1 16-4 30 1 36 9z"
          />
          <path
            opacity=".8"
            d="M330 70q7-6 17-5c10-10 24-8 30-4q12-18 34-10v19z"
          />
          <path d="M147 134q19-9 32-6 14-18 32-8 14-3 23 6 11-2 19 8z" />
        </g>

        <path
          d="M0 169q55-9 104-10c86-3 121-42 163-41 36 0 67-24 133-26v93H0z"
          fill="var(--hill)"
        />
        <path
          d="M115 165v-9h22v-3h17v-8h24v4h10v-8h17v-5h5v-4h4v9h11v-14h8v11h4v-9h16v6h8v-23h8v-5h4v21h5v-8h11v-4h5v6h10v-19h14v9h6V95h10v17h10V94h16v22h7v-12h7V89h12v12h14v64z"
          fill="var(--far)"
        />
        <path
          d="M208 157v-8h13v-5h14v-7h14v-17h10v4h8v9h8v-12h7v10h7v-19h4v-8h3v-3h4v4h3v36h11v-22h11v-4h14v-15h12v23h26v-20h9V91h14v76z"
          fill="var(--building)"
        />
        <use href="#tower" x="335" y="75" />
        <use href="#tower" x="358" y="70" />
        <path
          d="M305 154v-20h6v-6h10v-11h8v9h13v-6h7v-2h11v11h9v-17h6v-4h10V99h7v-4h8v64z"
          fill="var(--city)"
        />
        <path
          fill="url(#windows)"
          d="M369 112h14v20h-14zm17-10h11v38h-11zm-76 29h8v10h-8zm18-3h18v14h-18z"
        />
        <path
          d="M0 169h98l43-9h64l32-6h9l19-4h22l14-9h18l7-4h23l6-3h11l7-5h27v50H0z"
          fill="var(--bank)"
        />
        <path d="M0 166h400v34H0z" fill="url(#river)" />
        <g strokeLinecap="round">
          <path
            d="M280 170h53m-44 5h31m-72 1h29m5 5h16m9-1h14m-31 5h18m-29 4h20m22-4h10"
            stroke="var(--lit)"
            opacity=".64"
            strokeWidth="2"
          />
          <path
            d="M135 174h51m-25 6h30m8 0h10m20 2h33m-56 6h26m-20 6h51m58-2h28m-13-12h53m-15 8h34m-42-14h17"
            stroke="var(--highlight)"
            strokeWidth="2"
            opacity=".8"
          />
        </g>

        <g stroke="var(--bridge)">
          <path strokeWidth="3" d="M216 160q45-78 106-11m-92 10q42-77 105-10" />
          <path d="M225 148v10m10-21v20m10-28v27m10-31v30m10-32v31m10-30v29m10-28v27m10-23v22m10-17v16m10-8v8" />
          <path d="m137 164 263-24" strokeWidth="4" />
          <path d="m138 161 262-24" strokeWidth="1" />
          <path d="M167 161v10m53-15v16m109-25v25m43-28v26" strokeWidth="6" />
        </g>
        <path
          d="m163 159 5-.5m9-.8 3-.2m12-1 4-.5m11-1 4-.3m38-3.7 5-.4m7-.6 8-.6m40-3.8 3-.3m40-3.6 4-.4m12-1 3-.3m12-1 4-.4"
          stroke="var(--lit)"
          strokeWidth="2"
        />
        <path
          fill="var(--bridge)"
          d="M0 192q33-10 59-8l18 2q26-3 41 2l36 1 23 5 49 6H0zm400-15-21 3-5 4-22 5-16 2-18 9h82z"
        />
        <path
          d="M367 198q-4-9 6-10-2-7 7-8-2-14 11-11 1-8 9-9v40z"
          fill="var(--bridge)"
        />
      </g>
    </svg>
  );
}
