import { memo } from 'react';
// Draw the board in its own coordinate system, then project it onto the desk.
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const Chip = memo(function Chip() {
  return <svg className="chip" aria-hidden="true" viewBox="0 0 650 274" fill="none">
    <defs>
      <pattern id="mesh" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M24 0H0V24" stroke="var(--aqua)" strokeOpacity=".15" strokeWidth=".75" />
        <circle cx="1" cy="1" r="1" fill="var(--ice)" opacity=".45" />
      </pattern>
      <linearGradient id="lid" x2="1" y2="1">
        <stop stopColor="var(--aqua)" stopOpacity=".65" />
        <stop offset=".48" stopColor="var(--ocean)" />
        <stop offset="1" stopColor="var(--navy)" />
      </linearGradient>
      <linearGradient id="edge">
        <stop stopColor="var(--ocean)" />
        <stop offset=".48" stopColor="var(--aqua)" />
        <stop offset=".51" stopColor="var(--ocean)" />
        <stop offset="1" stopColor="var(--navy)" />
      </linearGradient>
      <radialGradient id="ambient">
        <stop stopColor="var(--aqua)" stopOpacity=".36" />
        <stop offset="1" stopColor="var(--aqua)" stopOpacity="0" />
      </radialGradient>
      <g id="wires">
        {range(12).map(i => {
          const y = (i - 5.5) * 13, end = 170 + ((i * 47) % 170), turn = y + (i < 6 ? -1 : 1) * (18 + i % 4 * 15);
          return <g key={i} stroke={i % 5 === 2 ? 'var(--ice)' : 'var(--aqua)'} opacity={i % 3 === 0 ? .84 : .48}>
            <path d={`M70 ${y}H${108 + i % 3 * 19}l${Math.abs(y - turn)} ${turn - y}H${end}`} strokeWidth={i % 3 === 0 ? 1.4 : .9} />
            <circle cx={end} cy={turn} r={i % 2 ? 3 : 4} fill={i % 4 === 1 ? 'var(--gold)' : 'var(--ocean)'} />
          </g>;
        })}
      </g>
      <g id="pins">{range(14).map(i => <g key={i} transform={'translate(0 ' + (i * 10 - 65) + ')'}>
        <path d="M69 0h11l13 13h11" stroke="var(--ocean)" strokeWidth="6" />
        <path d="M69 -2h11l13 13h11" stroke="var(--ice)" strokeWidth="3" />
      </g>)}</g>
    </defs>
    <ellipse cx="364" cy="148" rx="290" ry="190" fill="url(#ambient)" />
    <g transform="translate(364 171)">
      <g transform="matrix(1 .51 -1 .51 0 0)">
        <rect x="-390" y="-390" width="780" height="780" fill="url(#mesh)" />
        {[0, 90, 180, 270].map(n => <use key={n} href="#wires" transform={'rotate(' + n + ')'} />)}
        {[127, 117, 104].map((n, i) => <rect key={n} x={-n} y={-n} width={2 * n} height={2 * n} rx="13" stroke="var(--aqua)" opacity=".6" strokeDasharray={i === 1 ? '3 5' : undefined} fill={i === 2 ? 'var(--navy)' : 'none'} />)}
      </g>
      {[0, -8, -14, -25].map((y, i) => <g key={y} transform={'matrix(1 .51 -1 .51 0 ' + y + ')'}>
        <rect x="-96" y="-96" width="192" height="192" rx="12" fill={i === 1 ? 'var(--aqua)' : 'var(--navy)'} stroke="var(--aqua)" strokeWidth={i === 1 ? 3 : 1.25} />
        {i === 3 && [0, 90, 180, 270].map(n => <use key={n} href="#pins" transform={'rotate(' + n + ')'} />)}
      </g>)}
      <path d="M-150-56v18q0 5 9 10L-10 39q10 6 20 0l131-67q9-5 9-10v-18" fill="url(#edge)" stroke="var(--ice)" />
      <g transform="matrix(1 .51 -1 .51 0 -56)">
        <rect x="-78" y="-78" width="156" height="156" rx="11" stroke="var(--ice)" strokeWidth="2" fill="url(#lid)" />
        <rect x="-67" y="-67" width="134" height="134" rx="7" stroke="var(--aqua)" fill="url(#mesh)" />
        <rect x="-46" y="-46" width="92" height="92" rx="5" fill="var(--navy)" stroke="var(--aqua)" />
        {range(4).map(i => <g key={i} transform={'rotate(' + 90 * i + ')'}>{range(9).map(j => <path key={j} d={'M' + (j * 9 - 36) + ' 46v11'} stroke="var(--ice)" strokeWidth="2" />)}</g>)}
        <rect x="-38" y="-38" width="76" height="76" rx="4" fill="url(#lid)" stroke="var(--ice)" />
        <g stroke="var(--ice)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
          <path d="m-25-10 25-13 25 13L0 3Z M-25 0 0 13 25 0M-25 10 0 23 25 10" />
        </g>
        <circle cx="-72" cy="-62" r="2.6" fill="var(--gold)" />
      </g>
    </g>
  </svg>;
});
