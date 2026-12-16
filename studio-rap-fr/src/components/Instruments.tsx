import React from 'react';
import {random} from 'remotion';

// Palette « bleu d'enfer » de la vidéo JeanJass.
export const J = {
  bg: '#070b18',
  bg2: '#0f1a3a',
  ink: '#f4f2ec',
  mute: '#8c95b0',
  blue: '#4d7cff',
  blueSoft: 'rgba(77,124,255,0.18)',
  gold: '#ffc65c',
  coral: '#ff6b57',
  mint: '#5be3b5',
  line: 'rgba(244,242,236,0.14)',
  card: 'rgba(18,27,56,0.82)',
};
const PAD_COLORS = [J.blue, J.gold, J.coral, J.mint];

// Micro de studio dessiné en traits. lit : 0 → 1.
export const Mic: React.FC<{size?: number; lit?: number}> = ({size = 300, lit = 1}) => {
  const c = lit > 0.5 ? J.ink : J.mute;
  const glow = `drop-shadow(0 0 ${lit * 28}px rgba(77,124,255,${lit * 0.7}))`;
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 200 300" style={{filter: glow, opacity: 0.35 + lit * 0.65}}>
      <rect x="55" y="10" width="90" height="150" rx="45" fill="none" stroke={c} strokeWidth="6" />
      {[40, 58, 76, 94, 112, 130].map((y) => (
        <line key={y} x1="66" y1={y} x2="134" y2={y} stroke={c} strokeOpacity={0.45} strokeWidth="3" strokeLinecap="round" />
      ))}
      <line x1="100" y1="18" x2="100" y2="152" stroke={c} strokeOpacity={0.3} strokeWidth="3" />
      <path d="M35 120 Q35 205 100 205 Q165 205 165 120" fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" />
      <line x1="100" y1="205" x2="100" y2="262" stroke={c} strokeWidth="6" />
      <line x1="62" y1="266" x2="138" y2="266" stroke={c} strokeWidth="8" strokeLinecap="round" />
      <circle cx="100" cy="85" r={4 + lit * 3} fill={J.blue} opacity={lit} />
    </svg>
  );
};

// Pads de sampleur 4 × 4. Chaque frappe allume un pad qui s'éteint doucement.
export const Pads: React.FC<{frame: number; hits: [number, number][]; size?: number; dim?: number}> = ({
  frame,
  hits,
  size = 92,
  dim = 1,
}) => {
  const gap = Math.round(size * 0.16);
  const level = new Array(16).fill(0);
  for (const [f, pad] of hits) {
    if (frame >= f) level[pad] = Math.max(level[pad], Math.exp(-(frame - f) / 7));
  }
  return (
    <div style={{display: 'grid', gridTemplateColumns: `repeat(4, ${size}px)`, gap, opacity: 0.4 + dim * 0.6}}>
      {level.map((l, i) => {
        const col = PAD_COLORS[(i + Math.floor(i / 4)) % 4];
        return (
          <div
            key={i}
            style={{
              width: size,
              height: size,
              borderRadius: size * 0.2,
              background: l > 0.02 ? col : 'rgba(244,242,236,0.06)',
              opacity: l > 0.02 ? 0.35 + l * 0.65 : 1,
              border: `2px solid ${l > 0.02 ? col : 'rgba(244,242,236,0.16)'}`,
              boxShadow: l > 0.05 ? `0 0 ${20 + l * 40}px ${col}` : 'none',
              transform: `scale(${1 - l * 0.06})`,
            }}
          />
        );
      })}
    </div>
  );
};

// Rythme de pads : une frappe toutes les `step` images à partir de `from`.
export const beat = (from: number, to: number, step: number, seed: string): [number, number][] => {
  const out: [number, number][] = [];
  const pattern = [0, 5, 10, 15, 6, 9, 3, 12, 1, 14, 7, 8, 2, 13, 4, 11];
  let k = Math.floor(random(seed) * 16);
  for (let f = from; f < to; f += step) out.push([f, pattern[k++ % 16]]);
  return out;
};

// Clavier de piano : 14 touches blanches, touches enfoncées selon l'image.
export const Piano: React.FC<{frame: number; width?: number}> = ({frame, width = 860}) => {
  const n = 14;
  const kw = width / n;
  const h = kw * 4.2;
  const melody = [0, 4, 7, 11, 9, 7, 4, 2, 5, 9, 12, 11, 7, 4];
  const active = melody[Math.floor(frame / 8) % melody.length];
  const blacks = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];
  return (
    <svg width={width} height={h + 6} viewBox={`0 0 ${width} ${h + 6}`}>
      {new Array(n).fill(0).map((_, i) => {
        const on = i === active;
        return (
          <rect
            key={i}
            x={i * kw + 2}
            y={on ? 6 : 0}
            width={kw - 4}
            height={h}
            rx={8}
            fill={on ? J.gold : J.ink}
            opacity={on ? 1 : 0.92}
          />
        );
      })}
      {blacks.map((i) => (
        <rect key={`b${i}`} x={(i + 1) * kw - kw * 0.3} y={0} width={kw * 0.6} height={h * 0.6} rx={6} fill={J.bg} />
      ))}
    </svg>
  );
};

// Vinyle qui tourne, sillons et étiquette bleue.
export const Vinyl: React.FC<{frame: number; size?: number}> = ({frame, size = 560}) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{transform: `rotate(${frame * 3.2}deg)`}}>
    <circle cx="100" cy="100" r="98" fill="#05070f" stroke="rgba(244,242,236,0.25)" strokeWidth="1" />
    {new Array(16).fill(0).map((_, i) => (
      <circle key={i} cx="100" cy="100" r={44 + i * 3.3} fill="none" stroke="rgba(244,242,236,0.07)" strokeWidth="0.8" />
    ))}
    <path d="M100 6 A94 94 0 0 1 178 52" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="5" strokeLinecap="round" />
    <circle cx="100" cy="100" r="36" fill={J.blue} />
    <circle cx="100" cy="100" r="36" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
    <text x="100" y="96" textAnchor="middle" fill={J.ink} fontSize="10" fontFamily="Bricolage Grotesque" fontWeight="800">
      SAMPLE
    </text>
    <text x="100" y="110" textAnchor="middle" fill={J.ink} fontSize="6" fontFamily="JetBrains Mono" opacity="0.8">
      33 TOURS
    </text>
    <circle cx="100" cy="100" r="3" fill={J.bg} />
  </svg>
);

// Forme d'onde découpée en tranches, comme un sample qu'on « chope ».
export const Waveform: React.FC<{frame: number; width?: number; height?: number; slices?: number[]}> = ({
  frame,
  width = 900,
  height = 160,
  slices = [],
}) => {
  const bars = 90;
  const bw = width / bars;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {new Array(bars).fill(0).map((_, i) => {
        const a = 0.2 + 0.8 * Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11 + 1)) * (0.6 + random(`wf${i}`) * 0.4);
        const sl = Math.floor(i / (bars / 6));
        const on = slices.includes(sl);
        const play = Math.floor((frame * 1.5) % bars) === i;
        const hgt = a * height * 0.9;
        return (
          <rect
            key={i}
            x={i * bw + 1}
            y={(height - hgt) / 2}
            width={bw - 2}
            height={hgt}
            rx={bw / 2}
            fill={play ? J.ink : on ? J.gold : J.blue}
            opacity={on || play ? 1 : 0.45}
          />
        );
      })}
      {[1, 2, 3, 4, 5].map((k) => (
        <line key={k} x1={(k * width) / 6} y1={0} x2={(k * width) / 6} y2={height} stroke={J.ink} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="6 6" />
      ))}
    </svg>
  );
};
