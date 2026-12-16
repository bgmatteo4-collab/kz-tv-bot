import React from 'react';
import {C, F} from '../theme';

type Props = {
  r: number;
  hour: number; // angle en degrés
  minute: number;
  second: number;
  draw: number; // 0 → 1 : tracé du cadran
};

const NUMERALS: [string, number][] = [
  ['XII', 0],
  ['III', 90],
  ['VI', 180],
  ['IX', 270],
];

// Cadran d'horloge fin, dessiné en traits : il « s'écrit » avec draw.
export const ClockDial: React.FC<Props> = ({r, hour, minute, second, draw}) => {
  const size = r * 2 + 40;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{overflow: 'visible'}}>
      <circle
        cx={c}
        cy={c}
        r={r}
        fill="none"
        stroke={C.ink}
        strokeOpacity={0.5}
        strokeWidth={2}
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - draw)}
        transform={`rotate(-90 ${c} ${c})`}
      />
      <circle cx={c} cy={c} r={r - 34} fill="none" stroke={C.ink} strokeOpacity={0.12 * draw} strokeWidth={1} />
      {new Array(60).fill(0).map((_, i) => {
        const major = i % 5 === 0;
        const visible = i / 60 < draw;
        const a = (i * 6 * Math.PI) / 180;
        const r1 = r - (major ? 26 : 14);
        const r2 = r - 4;
        return (
          <line
            key={i}
            x1={c + Math.sin(a) * r1}
            y1={c - Math.cos(a) * r1}
            x2={c + Math.sin(a) * r2}
            y2={c - Math.cos(a) * r2}
            stroke={major ? C.ink : C.mute}
            strokeOpacity={visible ? (major ? 0.9 : 0.55) : 0}
            strokeWidth={major ? 3 : 1.5}
            strokeLinecap="round"
          />
        );
      })}
      {NUMERALS.map(([t, deg]) => {
        const a = (deg * Math.PI) / 180;
        const rr = r - 70;
        return (
          <text
            key={t}
            x={c + Math.sin(a) * rr}
            y={c - Math.cos(a) * rr}
            fill={C.ink}
            fillOpacity={0.85 * draw}
            fontFamily={F.serif}
            fontSize={44}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {t}
          </text>
        );
      })}
      <g transform={`rotate(${hour} ${c} ${c})`}>
        <line x1={c} y1={c + 22} x2={c} y2={c - r * 0.5} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      </g>
      <g transform={`rotate(${minute} ${c} ${c})`}>
        <line x1={c} y1={c + 30} x2={c} y2={c - r * 0.8} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      </g>
      <g transform={`rotate(${second} ${c} ${c})`}>
        <line x1={c} y1={c + 46} x2={c} y2={c - r * 0.88} stroke={C.ember} strokeWidth={2.5} strokeLinecap="round" />
      </g>
      <circle cx={c} cy={c} r={11} fill={C.ember} />
      <circle cx={c} cy={c} r={4} fill={C.bg} />
    </svg>
  );
};
