import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Html5Audio,
  interpolate,
  interpolateColors,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Backdrop, Dust, Grain, Vignette} from '../components/Atmosphere';
import {ClockDial} from '../components/ClockDial';
import {C, F} from '../theme';

// ── Données vérifiées (Deezer, Generations, Culturap, Rap2France — 16/12/2026) ──
const TRACKS: [string, string][] = [
  ['Monday', '3:16'],
  ['Comme Toi', '3:45'],
  ['Memento MORI', '2:49'],
  ['Mauvaise Météo', '3:05'],
  ['Hills', '3:08'],
  ['4 Chaînes', '3:10'],
  ['NO Weakness', '2:17'],
  ['La Couronne sur Le Cadran', '2:08'],
  ['Streetlights', '3:09'],
  ['La Cloche', '2:23'],
  ['Même Si On S’aime', '3:13'],
];
const WORD = 'MEMENTO MORI';
// Lettre n° i de « MEMENTO MORI » devant le titre n° i (l'espace est sautée).
const SLOT_OF_TRACK = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11];

// ── Chronologie (images, 30 par seconde) ──
const T = {
  hookIn: 4,
  hookOut: 96,
  clockIn: 100,
  clockSet: 158,
  clockOut: 192,
  cardIn: 196,
  rowsIn: 204,
  lettersStart: 250,
  letterGap: 8,
  revealStart: 352,
};

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ── Mise en page ──
const CARD = {x: 70, y: 520, w: 940, pad: 36, headH: 92, rowH: 66};
const CARD_H = CARD.pad * 2 + CARD.headH + TRACKS.length * CARD.rowH;
const WORD_Y = 372;
const FONT_WORD = 96;
const SLOT_W = 76;
const SPACE_W = 36;
const slotX = (() => {
  const widths = WORD.split('').map((ch) => (ch === ' ' ? SPACE_W : SLOT_W));
  const total = widths.reduce((a, b) => a + b, 0);
  let x = 540 - total / 2;
  return widths.map((w) => {
    const cx = x + w / 2;
    x += w;
    return cx;
  });
})();

const useSpring = (delay: number, config: Record<string, number>, durationInFrames?: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping: 20, stiffness: 140, mass: 0.9, ...config}, durationInFrames});
};

// Un mot qui monte, net à l'arrivée, flou au départ.
const Word: React.FC<{
  text: string;
  delay: number;
  exit?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({text, delay, exit = 99999, style, children}) => {
  const frame = useCurrentFrame();
  const p = useSpring(delay, {damping: 19, stiffness: 120});
  const e = interpolate(frame, [exit, exit + 12], [0, 1], {...CL, easing: Easing.in(Easing.cubic)});
  return (
    <span
      style={{
        display: 'inline-block',
        position: 'relative',
        transform: `translateY(${(1 - p) * 80 - e * 70}px)`,
        filter: `blur(${(1 - p) * 12 + e * 10}px)`,
        opacity: Math.min(1, p * 1.3) * (1 - e),
        marginRight: '0.24em',
        ...style,
      }}
    >
      {text}
      {children}
    </span>
  );
};

// ── Scène 1 : l'accroche ──
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const kick = useSpring(2, {damping: 22, stiffness: 120});
  if (frame > T.hookOut + 20) return null;
  const lines: {t: string; em?: boolean; underline?: boolean}[][] = [
    [{t: 'Josman'}, {t: 'a'}, {t: 'caché', em: true}],
    [{t: 'un'}, {t: 'message'}],
    [{t: 'dans'}, {t: 'sa'}, {t: 'tracklist.', underline: true}],
  ];
  const kickOut = interpolate(frame, [T.hookOut, T.hookOut + 10], [0, 1], CL);
  const under = interpolate(frame, [36, 56], [0, 1], {...CL, easing: Easing.bezier(0.65, 0, 0.35, 1)});
  let k = 0;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 92,
          top: 548,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          fontFamily: F.sans,
          fontWeight: 600,
          fontSize: 26,
          letterSpacing: '0.32em',
          color: C.mute,
          opacity: kick * (1 - kickOut),
          transform: `translateY(${(1 - kick) * 24}px)`,
        }}
      >
        <span style={{width: 12, height: 12, borderRadius: 6, background: C.ember}} />
        JOSMAN — MEMENTO MORI
      </div>
      <div style={{position: 'absolute', left: 88, top: 612, right: 60}}>
        {lines.map((line, li) => (
          <div key={li} style={{fontFamily: F.serif, fontSize: 132, lineHeight: 1.02, color: C.ink, whiteSpace: 'nowrap'}}>
            {line.map((w) => {
              const d = T.hookIn + k++ * 3.2;
              return (
                <Word
                  key={w.t}
                  text={w.t}
                  delay={d}
                  exit={T.hookOut + li * 2}
                  style={w.em ? {fontStyle: 'italic', color: C.ember} : undefined}
                >
                  {w.underline ? (
                    <span
                      style={{
                        position: 'absolute',
                        left: 4,
                        bottom: 6,
                        height: 6,
                        width: `calc(${under * 100}% - 40px)`,
                        borderRadius: 3,
                        background: C.ember,
                      }}
                    />
                  ) : null}
                </Word>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Cadran fantôme : il tourne en fond pendant l'accroche puis glisse vers l'horloge.
const GhostDial: React.FC = () => {
  const frame = useCurrentFrame();
  const t = useSpring(T.hookOut - 6, {damping: 24, stiffness: 60, mass: 1.1});
  const appear = interpolate(frame, [0, 30], [0, 1], CL);
  if (frame > T.clockIn + 30) return null;
  const scale = lerp(1.8, 1, t);
  const cy = lerp(1420, 730, t);
  const op = 0.13 * appear * (1 - t);
  return (
    <div style={{position: 'absolute', left: 540 - 320, top: cy - 320, width: 640, height: 640, transform: `scale(${scale}) rotate(${frame * 0.04}deg)`, opacity: op}}>
      <ClockDial r={300} hour={frame * 0.25} minute={frame * 3} second={frame * 6} draw={1} />
    </div>
  );
};

// ── Scène 2 : l'horloge, 12/12 à 12h12 ──
const Clock: React.FC = () => {
  const frame = useCurrentFrame();
  const inP = useSpring(T.clockIn, {damping: 22, stiffness: 90});
  const draw = interpolate(frame, [T.clockIn, T.clockIn + 34], [0, 1], {...CL, easing: Easing.inOut(Easing.cubic)});
  const hands = useSpring(T.clockIn + 4, {damping: 13, stiffness: 70}, T.clockSet - T.clockIn - 4);
  if (frame < T.clockIn - 2 || frame > T.clockOut + 16) return null;
  const minute = lerp(72 - 720, 72, hands);
  const hour = lerp(6 - 60, 6, hands);
  const since = Math.max(0, frame - T.clockIn);
  const sec = (Math.floor(since / 15) + Math.min(1, (since % 15) / 3)) * 6;
  const pulse = interpolate(frame, [T.clockSet, T.clockSet + 5, T.clockSet + 18], [0, 1, 0], CL);
  const out = interpolate(frame, [T.clockOut, T.clockOut + 14], [0, 1], {...CL, easing: Easing.in(Easing.cubic)});
  const stamp = 'SAMEDI 12.12 — 12:12';
  const typed = Math.floor(interpolate(frame, [T.clockIn + 24, T.clockIn + 50], [0, stamp.length], CL));
  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(1, inP * 1.4) * (1 - out),
        filter: `blur(${out * 10}px)`,
        transform: `translateY(${-out * 120}px)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 540 - 320,
          top: 410,
          width: 640,
          height: 640,
          transform: `scale(${lerp(0.86, 1, inP) + pulse * 0.025})`,
        }}
      >
        <ClockDial r={300} hour={hour} minute={minute} second={sec} draw={draw} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1110,
          width: '100%',
          textAlign: 'center',
          fontFamily: F.mono,
          fontWeight: 500,
          fontSize: 54,
          letterSpacing: '0.08em',
          color: C.ink,
        }}
      >
        {stamp.split('').map((ch, i) => (
          <span key={i} style={{opacity: i < typed ? 1 : 0, color: ch === '—' ? C.ember : undefined}}>
            {ch}
          </span>
        ))}
      </div>
      <div style={{position: 'absolute', top: 1210, width: '100%', textAlign: 'center', fontFamily: F.serif, fontSize: 78, color: C.ink}}>
        <Word text="Onze titres." delay={T.clockSet + 2} />
        <Word text="Zéro" delay={T.clockSet + 8} style={{fontStyle: 'italic', color: C.ember}} />
        <Word text="invité." delay={T.clockSet + 11} style={{marginRight: 0}} />
      </div>
    </AbsoluteFill>
  );
};

// ── Scène 3 : la tracklist et le message caché ──
const useCard = () => {
  const frame = useCurrentFrame();
  const p = useSpring(T.cardIn, {damping: 20, stiffness: 105});
  const out = interpolate(frame, [T.revealStart, T.revealStart + 22], [0, 1], {...CL, easing: Easing.in(Easing.cubic)});
  return {
    p,
    out,
    dy: (1 - p) * 420 + out * 460,
    rot: lerp(5, -1.2, p) + out * 7,
    opacity: Math.min(1, p * 1.6) * (1 - out),
  };
};

const rowLetterPos = (i: number, dy: number, rot: number) => {
  const cx = 540;
  const cy = CARD.y + CARD_H / 2 + dy;
  const x = CARD.x + CARD.pad + 22;
  const y = CARD.y + dy + CARD.pad + CARD.headH + i * CARD.rowH + CARD.rowH / 2;
  const a = (rot * Math.PI) / 180;
  return {
    x: cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
    y: cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
  };
};

const Tracklist: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const card = useCard();
  if (frame < T.cardIn - 2 || card.opacity <= 0.001) return null;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: CARD.x,
          top: CARD.y,
          width: CARD.w,
          height: CARD_H,
          transform: `translateY(${card.dy}px) rotate(${card.rot}deg)`,
          opacity: card.opacity,
          filter: `blur(${card.out * 12}px)`,
          borderRadius: 18,
          background: `linear-gradient(160deg, ${C.paper} 0%, #e2d4ba 55%, ${C.paperEdge} 100%)`,
          boxShadow: '0 50px 90px rgba(0,0,0,0.55), inset 0 0 140px rgba(120,86,46,0.32), inset 0 0 0 1px rgba(255,255,255,0.35)',
          padding: CARD.pad,
          color: C.inkDark,
        }}
      >
        <div
          style={{
            height: CARD.headH,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1.5px solid rgba(27,20,14,0.28)',
            marginBottom: 0,
          }}
        >
          <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: 24, letterSpacing: '0.34em'}}>MEMENTO MORI</span>
          <span style={{fontFamily: F.mono, fontSize: 21, color: C.muteDark, letterSpacing: '0.1em'}}>JOSMAN · 2026</span>
        </div>
        {TRACKS.map(([title, dur], i) => {
          const rp = spring({frame: frame - (T.rowsIn + i * 3), fps, config: {damping: 22, stiffness: 160}});
          const L = T.lettersStart + i * T.letterGap;
          const hl = interpolate(frame, [L - 6, L, L + 10, L + 24], [0, 1, 1, 0], CL);
          const taken = interpolate(frame, [L, L + 6], [0, 1], CL);
          return (
            <div
              key={title}
              style={{
                height: CARD.rowH,
                display: 'flex',
                alignItems: 'center',
                position: 'relative',
                opacity: rp,
                transform: `translateX(${(1 - rp) * 40}px)`,
                borderBottom: i < TRACKS.length - 1 ? '1px solid rgba(27,20,14,0.1)' : undefined,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: -14,
                  right: -14,
                  top: 6,
                  bottom: 6,
                  borderRadius: 10,
                  background: 'rgba(164,80,42,0.14)',
                  opacity: hl,
                }}
              />
              <span
                style={{
                  width: 44,
                  fontFamily: F.serif,
                  fontStyle: 'italic',
                  fontSize: 36,
                  color: C.emberDeep,
                  opacity: 1 - taken * 0.72,
                  position: 'relative',
                }}
              >
                {WORD[SLOT_OF_TRACK[i]]}
              </span>
              <span style={{width: 58, fontFamily: F.mono, fontSize: 21, color: C.muteDark, position: 'relative'}}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span style={{flex: 1, fontFamily: F.serif, fontSize: 40, position: 'relative', whiteSpace: 'nowrap'}}>{title}</span>
              <span style={{fontFamily: F.mono, fontSize: 21, color: C.muteDark, position: 'relative'}}>{dur}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Légende avant l'envol des lettres.
const Caption: React.FC = () => {
  const frame = useCurrentFrame();
  const p = useSpring(T.cardIn + 18, {damping: 22, stiffness: 120});
  const out = interpolate(frame, [T.lettersStart - 8, T.lettersStart + 4], [0, 1], CL);
  if (frame < T.cardIn || out >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 400,
        width: '100%',
        textAlign: 'center',
        fontFamily: F.sans,
        fontWeight: 500,
        fontSize: 34,
        color: C.ink,
        opacity: p * (1 - out),
        transform: `translateY(${(1 - p) * 20 - out * 14}px)`,
      }}
    >
      Regarde la petite lettre devant chaque titre.
    </div>
  );
};

// Les lettres qui s'envolent et forment le mot, puis la révélation.
const Message: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const card = useCard();
  const rv = useSpring(T.revealStart + 4, {damping: 24, stiffness: 70, mass: 1.1});
  const finalY = 820;
  const ty = rv * (finalY - WORD_Y);
  const sc = 1 + rv * 0.12;
  const dashIn = interpolate(frame, [T.lettersStart - 6, T.lettersStart + 8], [0, 1], CL);
  const dashOut = interpolate(frame, [T.revealStart, T.revealStart + 14], [0, 1], CL);
  if (frame < T.lettersStart - 8) return null;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 540 - 520,
          top: finalY - 520,
          width: 1040,
          height: 1040,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(228,138,75,0.32) 0%, rgba(228,138,75,0) 60%)',
          opacity: rv,
          filter: 'blur(20px)',
        }}
      />
      <AbsoluteFill style={{transform: `translateY(${ty}px) scale(${sc})`, transformOrigin: `540px ${WORD_Y}px`}}>
        {WORD.split('').map((ch, k) => {
          if (ch === ' ') return null;
          const i = SLOT_OF_TRACK.indexOf(k);
          const L = T.lettersStart + i * T.letterGap;
          const landed = interpolate(frame, [L + 8, L + 14], [0, 1], CL);
          return (
            <div
              key={`d${k}`}
              style={{
                position: 'absolute',
                left: slotX[k] - 24,
                top: WORD_Y + 62,
                width: 48,
                height: 3,
                borderRadius: 2,
                background: interpolateColors(landed, [0, 1], [C.line, C.ember]),
                opacity: dashIn * (1 - dashOut),
              }}
            />
          );
        })}
        {SLOT_OF_TRACK.map((k, i) => {
          const L = T.lettersStart + i * T.letterGap;
          if (frame < L) return null;
          const cfg = {damping: 15, stiffness: 120, mass: 0.75};
          const p = spring({frame: frame - L, fps, config: cfg});
          const pPrev = spring({frame: frame - L - 1, fps, config: cfg});
          const from = rowLetterPos(i, card.dy, card.rot);
          const x = lerp(from.x, slotX[k], p);
          const y = lerp(from.y, WORD_Y, p) - Math.sin(Math.min(1, p) * Math.PI) * 170;
          const scale = lerp(36 / FONT_WORD, 1, p);
          const blur = Math.min(7, Math.abs(p - pPrev) * 55);
          const color = interpolateColors(p, [0, 0.75, 1], [C.ember, C.ember, C.ink]);
          return (
            <div
              key={`l${k}`}
              style={{
                position: 'absolute',
                left: x - 60,
                top: y - 60,
                width: 120,
                height: 120,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: F.serif,
                fontSize: FONT_WORD,
                lineHeight: 1,
                color,
                transform: `scale(${scale}) rotate(${(1 - Math.min(1, p)) * (i % 2 ? 16 : -16)}deg)`,
                filter: `blur(${blur}px)`,
                textShadow: rv > 0 ? `0 0 ${rv * 40}px rgba(228,138,75,${rv * 0.45})` : undefined,
              }}
            >
              {WORD[k]}
            </div>
          );
        })}
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 1000, width: '100%', textAlign: 'center', fontFamily: F.serif, fontSize: 72, color: C.ink}}>
        <Word text="Onze titres." delay={T.revealStart + 26} />
        <Word text="Onze lettres." delay={T.revealStart + 32} style={{marginRight: 0}} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1102,
          width: '100%',
          textAlign: 'center',
          fontFamily: F.serif,
          fontStyle: 'italic',
          fontSize: 56,
          color: C.ember,
        }}
      >
        <Word text="« Souviens-toi" delay={T.revealStart + 46} />
        <Word text="que" delay={T.revealStart + 49} />
        <Word text="tu" delay={T.revealStart + 52} />
        <Word text="vas" delay={T.revealStart + 55} />
        <Word text="mourir. »" delay={T.revealStart + 58} style={{marginRight: 0}} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1226,
          width: '100%',
          textAlign: 'center',
          fontFamily: F.mono,
          fontSize: 22,
          letterSpacing: '0.24em',
          color: C.mute,
          opacity: interpolate(frame, [T.revealStart + 66, T.revealStart + 80], [0, 1], CL),
        }}
      >
        JOSMAN · SORTI LE 12.12.2026
      </div>
    </AbsoluteFill>
  );
};

// ── Son : uniquement des sons fabriqués maison (aucun droit d'auteur) ──
const Sound: React.FC = () => {
  const tick = staticFile('sfx/tick.wav');
  const whoosh = staticFile('sfx/whoosh.wav');
  return (
    <>
      <Html5Audio src={staticFile('sfx/drone.wav')} volume={0.55} />
      <Sequence from={T.hookOut - 4}>
        <Html5Audio src={whoosh} volume={0.45} />
      </Sequence>
      {[T.clockIn + 15, T.clockIn + 30, T.clockIn + 45].map((f) => (
        <Sequence key={`c${f}`} from={f} durationInFrames={10}>
          <Html5Audio src={tick} volume={0.28} />
        </Sequence>
      ))}
      <Sequence from={T.clockSet} durationInFrames={10}>
        <Html5Audio src={tick} volume={0.9} />
      </Sequence>
      <Sequence from={T.cardIn - 4}>
        <Html5Audio src={whoosh} volume={0.4} />
      </Sequence>
      {SLOT_OF_TRACK.map((_, i) => (
        <Sequence key={`t${i}`} from={T.lettersStart + i * T.letterGap + 9} durationInFrames={10}>
          <Html5Audio src={tick} volume={0.45 + i * 0.03} />
        </Sequence>
      ))}
      <Sequence from={T.revealStart - 2}>
        <Html5Audio src={whoosh} volume={0.5} />
      </Sequence>
      <Sequence from={T.revealStart + 8}>
        <Html5Audio src={staticFile('sfx/boom.wav')} volume={0.95} />
      </Sequence>
    </>
  );
};

export const MementoMori: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = interpolate(frame, [0, 450], [1, 1.045]);
  const fadeIn = interpolate(frame, [0, 8], [0, 1], CL);
  const dust = interpolate(frame, [0, T.revealStart, T.revealStart + 30], [0.7, 0.8, 1.6], CL);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{opacity: fadeIn, transform: `scale(${cam})`}}>
        <Backdrop glow={interpolate(frame, [T.revealStart, T.revealStart + 30], [1, 1.8], CL)} />
        <Dust amount={dust} />
        <GhostDial />
        <Hook />
        <Clock />
        <Caption />
        <Tracklist />
        <Message />
      </AbsoluteFill>
      <Vignette />
      <Grain />
      <Sound />
    </AbsoluteFill>
  );
};
