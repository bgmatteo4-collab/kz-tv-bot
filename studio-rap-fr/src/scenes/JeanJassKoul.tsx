import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Html5Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import timingData from '../data/jj-timing.json';
import {Grain, Vignette} from '../components/Atmosphere';
import {beat, J, Mic, Pads, Piano, Vinyl, Waveform} from '../components/Instruments';
import {F} from '../theme';

// ── Données de timing : produites à partir de la voix off (phrases et mots) ──
type Cap = {start: number; end: number; words: {w: string; start: number; end: number}[]};
type Timing = {
  fps: number;
  durationInFrames: number;
  audio: string | null;
  sentences: Record<string, {start: number; end: number}>;
  captions: Cap[];
};
const TM = timingData as unknown as Timing;
export const JJ_DURATION = TM.durationInFrames;
const FPS = 30;
const S = (id: string) => Math.round(TM.sentences[id].start * FPS);
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sp = (frame: number, delay: number, cfg: Record<string, number> = {}) =>
  spring({frame: frame - delay, fps: FPS, config: {damping: 20, stiffness: 150, mass: 0.9, ...cfg}});

// Apparition « Apple » : monte, se précise, prend son opacité.
const Rise: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; dist?: number}> = ({
  at,
  children,
  style,
  dist = 60,
}) => {
  const frame = useCurrentFrame();
  const p = sp(frame, at, {damping: 19, stiffness: 120});
  return (
    <div
      style={{
        transform: `translateY(${(1 - p) * dist}px)`,
        opacity: Math.min(1, p * 1.3),
        filter: `blur(${(1 - Math.min(1, p)) * 10}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Enveloppe d'une scène : sortie floutée sur les dernières images.
const Scene: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => (
  <Sequence from={from} durationInFrames={Math.max(1, to - from + 12)}>
    <SceneExit len={to - from}>{children}</SceneExit>
  </Sequence>
);
const SceneExit: React.FC<{len: number; children: React.ReactNode}> = ({len, children}) => {
  const frame = useCurrentFrame();
  const e = interpolate(frame, [len - 4, len + 10], [0, 1], {...CL, easing: Easing.in(Easing.cubic)});
  return <AbsoluteFill style={{opacity: 1 - e, filter: `blur(${e * 14}px)`, transform: `scale(${1 - e * 0.05})`}}>{children}</AbsoluteFill>;
};

const Label: React.FC<{children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({children, color = J.mute, style}) => (
  <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 28, letterSpacing: '0.28em', color, textTransform: 'uppercase', ...style}}>{children}</div>
);

const Title: React.FC<{children: React.ReactNode; size?: number; style?: React.CSSProperties}> = ({children, size = 120, style}) => (
  <div style={{fontFamily: F.display, fontWeight: 800, fontSize: size, lineHeight: 0.95, letterSpacing: '-0.035em', color: J.ink, ...style}}>
    {children}
  </div>
);

const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      background: J.card,
      border: `1.5px solid ${J.line}`,
      borderRadius: 34,
      boxShadow: '0 40px 90px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
      backdropFilter: 'blur(20px)',
      ...style,
    }}
  >
    {children}
  </div>
);

// ── Fond : nuit bleue, grille de points, lueur qui se déplace ──
const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const gx = 540 + Math.sin(frame / 80) * 200;
  const gy = 820 + Math.cos(frame / 110) * 160;
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 30%, ${J.bg2} 0%, ${J.bg} 62%, #03050c 100%)`}}>
      <svg width="1080" height="1920" style={{position: 'absolute', opacity: 0.5}}>
        <defs>
          <pattern id="dots" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.6" fill="rgba(244,242,236,0.12)" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#dots)" />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: gx - 560,
          top: gy - 560,
          width: 1120,
          height: 1120,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(77,124,255,0.22) 0%, rgba(77,124,255,0) 62%)',
          filter: 'blur(30px)',
        }}
      />
    </AbsoluteFill>
  );
};

// ── Sous-titres : 1 à 3 mots, le mot dit s'allume en bleu ──
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const idx = TM.captions.findIndex((c, i) => t >= c.start - 0.05 && t < (TM.captions[i + 1]?.start ?? c.end + 0.6));
  if (idx < 0) return null;
  const cap = TM.captions[idx];
  const local = frame - Math.round((cap.start - 0.05) * FPS);
  const p = sp(local, 0, {damping: 16, stiffness: 220, mass: 0.6});
  return (
    <div
      style={{
        position: 'absolute',
        top: 1318,
        left: 70,
        right: 70,
        textAlign: 'center',
        fontFamily: F.display,
        fontWeight: 800,
        fontSize: 64,
        lineHeight: 1.05,
        letterSpacing: '-0.02em',
        color: J.ink,
        textShadow: '0 4px 24px rgba(0,0,0,0.85), 0 2px 4px rgba(0,0,0,0.9)',
        transform: `scale(${0.86 + p * 0.14})`,
        opacity: Math.min(1, p * 1.5),
      }}
    >
      {cap.words.map((w, i) => {
        const on = t >= w.start - 0.03;
        return (
          <span key={i} style={{color: on ? J.ink : 'rgba(244,242,236,0.42)', marginRight: '0.24em'}}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

// ── Scène A : deux casquettes ──
const SceneHook: React.FC<{len: number}> = ({len}) => {
  const frame = useCurrentFrame();
  const s2 = S('s02');
  const flip = sp(frame, s2 - 4, {damping: 18, stiffness: 110});
  const micLit = 1 - flip;
  return (
    <AbsoluteFill>
      <Rise at={2} style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center'}}>
        <Label>Rap belge · 2026</Label>
      </Rise>
      <Rise at={6} style={{position: 'absolute', top: 360, width: '100%', textAlign: 'center'}}>
        <Title size={176}>JEANJASS</Title>
      </Rise>
      <div style={{position: 'absolute', top: 570, width: '100%', display: 'flex', justifyContent: 'center', perspective: 900}}>
        <div style={{position: 'relative', height: 96, width: 520, transformStyle: 'preserve-3d', transform: `rotateX(${flip * 180}deg)`}}>
          {[
            {text: 'le rappeur', bg: 'rgba(244,242,236,0.1)', col: J.ink, rot: 0},
            {text: 'le beatmaker', bg: J.blue, col: '#fff', rot: 180},
          ].map((f) => (
            <div
              key={f.text}
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 48,
                background: f.bg,
                border: `1.5px solid ${J.line}`,
                color: f.col,
                fontFamily: F.display,
                fontWeight: 700,
                fontSize: 54,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backfaceVisibility: 'hidden',
                transform: `rotateX(${f.rot}deg)`,
                opacity: interpolate(frame, [8, 20], [0, 1], CL),
              }}
            >
              {f.text}
            </div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', top: 760, left: 90, right: 90, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <Rise at={12}>
          <div style={{transform: `scale(${0.9 + micLit * 0.1})`}}>
            <Mic size={250} lit={micLit} />
          </div>
        </Rise>
        <Rise at={16}>
          <Pads frame={frame} size={92} dim={flip} hits={beat(s2, len + 20, 6, 'hook')} />
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

// ── Scène B : KOUL et l'année 2026 ──
const SceneKoul: React.FC<{base: number}> = ({base}) => {
  const frame = useCurrentFrame();
  const s4 = S('s04') - base;
  const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const draw = interpolate(frame, [s4 + 6, s4 + 40], [0, 1], {...CL, easing: Easing.inOut(Easing.cubic)});
  const x0 = 110;
  const step = 860 / 11;
  return (
    <AbsoluteFill>
      <Rise at={2} style={{position: 'absolute', top: 250, left: 90, right: 90}}>
        <Card style={{padding: '44px 48px'}}>
          <Label color={J.blue}>Nouveau projet · 13.11.2026</Label>
          <Title size={220} style={{marginTop: 18}}>
            KOUL
          </Title>
          <div style={{display: 'flex', gap: 22, marginTop: 30}}>
            {[
              ['7', 'titres'],
              ['18', 'minutes'],
              ['2e', 'projet solo de l’année'],
            ].map(([n, l], i) => (
              <Rise key={l} at={14 + i * 5} dist={30} style={{flex: 1}}>
                <div style={{background: 'rgba(244,242,236,0.06)', borderRadius: 22, padding: '20px 24px'}}>
                  <div style={{fontFamily: F.display, fontWeight: 800, fontSize: 76, color: i === 0 ? J.gold : J.ink, lineHeight: 1}}>{n}</div>
                  <div style={{fontFamily: F.sans, fontSize: 26, color: J.mute, marginTop: 8}}>{l}</div>
                </div>
              </Rise>
            ))}
          </div>
          <div style={{fontFamily: F.mono, fontSize: 22, color: J.mute, marginTop: 26, letterSpacing: '0.08em'}}>OTORO RECORDS</div>
        </Card>
      </Rise>
      <div style={{position: 'absolute', top: 960, left: 0, right: 0, opacity: interpolate(frame, [s4 - 4, s4 + 8], [0, 1], CL)}}>
        <Label style={{textAlign: 'center'}}>Ses projets solo en 2026</Label>
        <svg width="1080" height="250" style={{marginTop: 30}}>
          <line x1={x0} y1="90" x2={x0 + 860} y2="90" stroke={J.line} strokeWidth="4" strokeLinecap="round" />
          <line x1={x0 + step * 4} y1="90" x2={x0 + step * 4 + step * 6 * draw} y2="90" stroke={J.blue} strokeWidth="6" strokeLinecap="round" />
          {months.map((m, i) => (
            <text key={i} x={x0 + i * step} y="150" textAnchor="middle" fill={i === 4 || i === 10 ? J.ink : J.mute} fontFamily="JetBrains Mono" fontSize="24">
              {m}
            </text>
          ))}
          {[
            [4, 'Les champs de sacs plastique', s4 + 2],
            [10, 'KOUL', s4 + 34],
          ].map(([i, label, at]) => {
            const p = sp(frame, at as number, {damping: 14, stiffness: 180});
            const x = x0 + (i as number) * step;
            return (
              <g key={label as string} opacity={Math.min(1, p)}>
                <circle cx={x} cy="90" r={14 * p} fill={J.gold} />
                <text
                  x={i === 4 ? x - 24 : x + 24}
                  y={i === 4 ? 50 : 212}
                  textAnchor={i === 4 ? 'start' : 'end'}
                  fill={i === 4 ? J.ink : J.gold}
                  fontFamily="Bricolage Grotesque"
                  fontWeight="700"
                  fontSize="32"
                >
                  {label as string}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// ── Scène C : les crédits, Jassim Ramdani ──
const TRACKS: [string, string][] = [
  ['J’ai perdu mes AirPods', 'Jassim Ramdani'],
  ['Anne et Brahim', '—'],
  ['Bleu d’enfer', 'Jassim Ramdani'],
  ['Des fois', 'Jason Beck'],
  ['Mont Sinaï skit', '—'],
  ['RWA', 'Jassim Ramdani'],
  ['Comme si j’étais la mer', 'Jassim Ramdani'],
];
const SceneCredits: React.FC<{base: number}> = ({base}) => {
  const frame = useCurrentFrame();
  const s6 = S('s06') - base;
  const s7 = S('s07') - base;
  const s8 = S('s08') - base;
  const mine = [0, 2, 5, 6];
  const count = mine.filter((_, k) => frame >= s6 + 26 + k * 7).length;
  const toId = sp(frame, s7, {damping: 20, stiffness: 120});
  const toSplit = sp(frame, s8, {damping: 22, stiffness: 110});
  const stamp = sp(frame, s7 + 14, {damping: 11, stiffness: 260, mass: 0.7});
  return (
    <AbsoluteFill>
      {/* Liste des crédits */}
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: 70,
          right: 70,
          opacity: 1 - toId,
          transform: `translateY(${-toId * 80}px) scale(${1 - toId * 0.06})`,
          filter: `blur(${toId * 10}px)`,
        }}
      >
        <Rise at={2}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 22}}>
            <Title size={92}>Crédits</Title>
            <div style={{fontFamily: F.mono, fontSize: 30, color: count ? J.gold : J.mute, marginBottom: 10}}>{count} / 7</div>
          </div>
        </Rise>
        <Card style={{padding: '14px 30px'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: `1px solid ${J.line}`}}>
            <Label style={{fontSize: 20}}>Titre</Label>
            <Label style={{fontSize: 20}}>Compositeur</Label>
          </div>
          {TRACKS.map(([t, c], i) => {
            const rp = sp(frame, 6 + i * 3, {damping: 22, stiffness: 160});
            const k = mine.indexOf(i);
            const hl = k >= 0 ? sp(frame, s6 + 26 + k * 7, {damping: 18, stiffness: 200}) : 0;
            return (
              <div
                key={t}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  height: 92,
                  borderBottom: i < 6 ? `1px solid ${J.line}` : undefined,
                  opacity: rp,
                  transform: `translateX(${(1 - rp) * 50}px)`,
                }}
              >
                <span style={{fontFamily: F.display, fontWeight: 700, fontSize: 38, color: J.ink}}>
                  <span style={{fontFamily: F.mono, fontSize: 22, color: J.mute, marginRight: 18}}>0{i + 1}</span>
                  {t}
                </span>
                <span
                  style={{
                    fontFamily: F.mono,
                    fontSize: 25,
                    padding: '8px 14px',
                    borderRadius: 12,
                    color: hl > 0.5 ? J.bg : c === 'Jason Beck' ? J.gold : J.mute,
                    background: `rgba(77,124,255,${hl})`,
                    boxShadow: hl > 0.5 ? `0 0 30px rgba(77,124,255,${hl * 0.7})` : 'none',
                    fontWeight: hl > 0.5 ? 500 : 400,
                  }}
                >
                  {c}
                </span>
              </div>
            );
          })}
        </Card>
      </div>
      {/* Carte d'identité : Jassim Ramdani = JeanJass */}
      <div
        style={{
          position: 'absolute',
          top: 330,
          left: 110,
          right: 110,
          opacity: toId * (1 - toSplit),
          transform: `translateY(${(1 - toId) * 140 - toSplit * 160}px) rotate(${lerp(-6, -2, toId)}deg) scale(${1 - toSplit * 0.2})`,
        }}
      >
        <Card style={{padding: '40px 44px', background: '#f4f2ec', color: J.bg}}>
          <Label color="#5c6787">Nom de naissance</Label>
          <div style={{fontFamily: F.display, fontWeight: 800, fontSize: 92, lineHeight: 1, marginTop: 14, letterSpacing: '-0.03em', color: J.bg}}>
            Jassim
            <br />
            Ramdani
          </div>
          <div style={{height: 2, background: 'rgba(7,11,24,0.15)', margin: '30px 0 20px'}} />
          <div style={{fontFamily: F.mono, fontSize: 24, color: '#5c6787'}}>BRUXELLES · 1988 · RAPPEUR, BEATMAKER</div>
          <div
            style={{
              position: 'absolute',
              right: 34,
              bottom: 64,
              border: `6px solid ${J.coral}`,
              color: J.coral,
              borderRadius: 18,
              padding: '6px 22px',
              fontFamily: F.display,
              fontWeight: 800,
              fontSize: 66,
              transform: `rotate(-12deg) scale(${lerp(2.2, 1, Math.min(1, stamp))})`,
              opacity: Math.min(1, stamp * 1.4),
            }}
          >
            JEANJASS
          </div>
        </Card>
      </div>
      {/* Au micro et aux machines */}
      <div style={{position: 'absolute', top: 260, left: 70, right: 70, opacity: toSplit}}>
        <Rise at={s8 + 2}>
          <Title size={84} style={{textAlign: 'center'}}>
            Au micro
            <span style={{color: J.blue}}> et </span>
            aux machines
          </Title>
        </Rise>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 70, marginTop: 50}}>
          <Rise at={s8 + 8}>
            <Mic size={190} lit={1} />
          </Rise>
          <Rise at={s8 + 12}>
            <Pads frame={frame} size={64} hits={beat(s8 + 12, s8 + 400, 5, 'split')} />
          </Rise>
        </div>
        <div style={{marginTop: 46, display: 'grid', gap: 14}}>
          {[0, 2, 5, 6].map((i, k) => (
            <Rise key={i} at={s8 + 6 + k * 9} dist={30}>
              <div
                style={{
                  background: 'rgba(77,124,255,0.14)',
                  border: `1.5px solid rgba(77,124,255,0.45)`,
                  borderRadius: 20,
                  padding: '16px 24px',
                  fontFamily: F.display,
                  fontWeight: 700,
                  fontSize: 38,
                  color: J.ink,
                }}
              >
                {TRACKS[i][0]}
              </div>
            </Rise>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── Scène D : Jason Beck = Chilly Gonzales ──
const SceneGonzales: React.FC<{base: number}> = ({base}) => {
  const frame = useCurrentFrame();
  const s10 = S('s10') - base;
  const rev = sp(frame, s10 + 18, {damping: 16, stiffness: 140});
  return (
    <AbsoluteFill>
      <Rise at={2} style={{position: 'absolute', top: 260, left: 90, right: 90}}>
        <Label>04 · Des fois</Label>
        <div style={{fontFamily: F.sans, fontSize: 34, color: J.mute, marginTop: 34}}>Compositeur</div>
        <div style={{position: 'relative', height: 130, marginTop: 6}}>
          <Title
            size={124}
            style={{position: 'absolute', opacity: 1 - rev, transform: `translateY(${-rev * 60}px)`, filter: `blur(${rev * 8}px)`}}
          >
            Jason Beck
          </Title>
          <Title
            size={124}
            style={{
              position: 'absolute',
              color: J.gold,
              opacity: rev,
              transform: `translateY(${(1 - rev) * 60}px)`,
              filter: `blur(${(1 - Math.min(1, rev)) * 8}px)`,
              whiteSpace: 'nowrap',
            }}
          >
            Chilly Gonzales
          </Title>
        </div>
        <div style={{fontFamily: F.sans, fontSize: 36, color: J.ink, marginTop: 26, opacity: interpolate(frame, [s10 + 30, s10 + 42], [0, 1], CL)}}>
          Le pianiste. Jason Beck, c’est son vrai nom.
        </div>
      </Rise>
      <Rise at={s10 - 6} style={{position: 'absolute', top: 820, left: 110}}>
        <Piano frame={frame} width={860} />
      </Rise>
    </AbsoluteFill>
  );
};

// ── Scène E : il produit pour les autres ──
const PRODS = [
  {id: 's12', year: '2023', title: 'Bitume Caviar', who: 'Isha & Limsa d’Aulnay', note: '2 sons placés'},
  {id: 's13', year: '2025', title: 'Cognac et cigarettes', who: 'Jungle Jack', note: 'Toute la partie instru'},
  {id: 's14', year: '2025', title: 'Glasgow', who: 'Absolem', note: 'Prod avec Dee Eye'},
];
const SceneOthers: React.FC<{base: number}> = ({base}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Rise at={2} style={{position: 'absolute', top: 230, left: 90, right: 90}}>
        <Label color={J.blue}>Deuxième casquette</Label>
        <Title size={96} style={{marginTop: 16}}>
          Il produit aussi
          <br />
          pour les autres
        </Title>
      </Rise>
      <div style={{position: 'absolute', top: 530, left: 90, right: 90}}>
        <div style={{position: 'absolute', left: 34, top: 20, bottom: 20, width: 4, borderRadius: 2, background: J.line}} />
        {PRODS.map((p, i) => {
          const at = S(p.id) - base;
          const q = sp(frame, at, {damping: 18, stiffness: 140});
          return (
            <div key={p.id} style={{display: 'flex', gap: 30, marginBottom: 20, opacity: Math.min(1, q * 1.3), transform: `translateX(${(1 - q) * 80}px)`}}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  flex: '0 0 72px',
                  borderRadius: 36,
                  background: i === 0 ? J.mint : i === 1 ? J.gold : J.coral,
                  marginTop: 26,
                  boxShadow: `0 0 ${30 * q}px ${i === 0 ? J.mint : i === 1 ? J.gold : J.coral}`,
                  transform: `scale(${0.4 + 0.6 * q})`,
                }}
              />
              <Card style={{flex: 1, padding: '20px 28px'}}>
                <div style={{fontFamily: F.mono, fontSize: 24, color: J.mute}}>{p.year} · {p.who}</div>
                <div style={{fontFamily: F.display, fontWeight: 800, fontSize: 50, color: J.ink, marginTop: 4, letterSpacing: '-0.02em'}}>{p.title}</div>
                <div style={{display: 'inline-block', marginTop: 12, padding: '6px 14px', borderRadius: 10, background: J.blueSoft, color: J.blue, fontFamily: F.sans, fontWeight: 600, fontSize: 24}}>
                  {p.note}
                </div>
              </Card>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── Scène F : « Je suis un sampleur » ──
const SceneSampler: React.FC<{base: number}> = ({base}) => {
  const frame = useCurrentFrame();
  const s16 = S('s16') - base;
  const q2 = sp(frame, s16, {damping: 20, stiffness: 120});
  const slices = [0, 1, 2, 3, 4, 5].filter((k) => frame > 20 + k * 14).slice(-2);
  return (
    <AbsoluteFill>
      <Rise at={0} style={{position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${1 - q2 * 0.25}) translateY(${-q2 * 60}px)`}}>
          <Vinyl frame={frame} size={480} />
        </div>
      </Rise>
      <Rise at={8} style={{position: 'absolute', top: 760, left: 90, right: 90}}>
        <Waveform frame={frame} width={900} height={130} slices={slices} />
      </Rise>
      <div style={{position: 'absolute', top: 950, left: 80, right: 80, textAlign: 'center'}}>
        <div style={{opacity: 1 - q2, transform: `translateY(${-q2 * 40}px)`, filter: `blur(${q2 * 8}px)`}}>
          <Rise at={6}>
            <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 96, color: J.ink, lineHeight: 1, whiteSpace: 'nowrap'}}>« Je suis un sampleur. »</div>
          </Rise>
        </div>
        <div style={{position: 'absolute', top: 0, left: 0, right: 0, opacity: q2, transform: `translateY(${(1 - q2) * 40}px)`}}>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: J.ink, lineHeight: 1.08}}>
            « … dénicher le son que personne n’a trouvé et que personne ne trouvera »
          </div>
        </div>
        <div style={{position: 'absolute', top: 190, left: 0, right: 0, fontFamily: F.mono, fontSize: 22, color: J.mute, letterSpacing: '0.12em', opacity: interpolate(frame, [12, 24], [0, 1], CL)}}>
          JEANJASS · BOOSKA-P · 2024
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── Scène G : question finale ──
const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const dots = Math.floor(frame / 8) % 4;
  return (
    <AbsoluteFill>
      <Rise at={0} style={{position: 'absolute', top: 360, width: '100%', textAlign: 'center'}}>
        <Title size={150}>
          Tu savais
          <br />
          <span style={{color: J.blue}}>que c’était lui ?</span>
        </Title>
      </Rise>
      <Rise at={14} style={{position: 'absolute', top: 760, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            background: J.ink,
            color: J.bg,
            borderRadius: '40px 40px 40px 10px',
            padding: '30px 44px',
            fontFamily: F.display,
            fontWeight: 700,
            fontSize: 46,
            boxShadow: '0 30px 60px rgba(0,0,0,0.45)',
          }}
        >
          Dis-le en commentaire{'.'.repeat(dots)}
          <span style={{opacity: 0}}>{'.'.repeat(3 - dots)}</span>
        </div>
      </Rise>
      <Rise at={20} style={{position: 'absolute', top: 980, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <Pads frame={frame} size={70} hits={beat(20, 600, 4, 'outro')} />
      </Rise>
    </AbsoluteFill>
  );
};

// ── Sons ──
const Sound: React.FC = () => {
  const pad = staticFile('sfx/pad.wav');
  const whoosh = staticFile('sfx/whoosh.wav');
  const cuts = ['s03', 's05', 's09', 's11', 's15', 's17'].map(S);
  return (
    <>
      {TM.audio ? <Html5Audio src={staticFile(TM.audio)} volume={1} /> : null}
      {cuts.map((f) => (
        <Sequence key={`w${f}`} from={Math.max(0, f - 6)} durationInFrames={24}>
          <Html5Audio src={whoosh} volume={0.22} />
        </Sequence>
      ))}
      {[0, 6, 12, 18].map((k) => (
        <Sequence key={`p${k}`} from={S('s02') + k} durationInFrames={12}>
          <Html5Audio src={pad} volume={0.3} />
        </Sequence>
      ))}
      <Sequence from={S('s07') + 14} durationInFrames={20}>
        <Html5Audio src={staticFile('sfx/stamp.wav')} volume={0.5} />
      </Sequence>
      {[0, 1, 2, 3].map((k) => (
        <Sequence key={`h${k}`} from={S('s06') + 26 + k * 7} durationInFrames={8}>
          <Html5Audio src={staticFile('sfx/pop.wav')} volume={0.18} />
        </Sequence>
      ))}
      <Sequence from={S('s15')} durationInFrames={S('s17') - S('s15')}>
        <Html5Audio src={staticFile('sfx/crackle.wav')} volume={0.07} />
      </Sequence>
    </>
  );
};

export const JeanJassKoul: React.FC = () => {
  const end = TM.durationInFrames;
  const cuts = {
    a: 0,
    b: S('s03'),
    c: S('s05'),
    d: S('s09'),
    e: S('s11'),
    f: S('s15'),
    g: S('s17'),
  };
  const frame = useCurrentFrame();
  const cam = interpolate(frame, [0, end], [1, 1.03]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${cam})`}}>
        <Backdrop />
        <Scene from={cuts.a} to={cuts.b}>
          <SceneHook len={cuts.b - cuts.a} />
        </Scene>
        <Scene from={cuts.b} to={cuts.c}>
          <SceneKoul base={cuts.b} />
        </Scene>
        <Scene from={cuts.c} to={cuts.d}>
          <SceneCredits base={cuts.c} />
        </Scene>
        <Scene from={cuts.d} to={cuts.e}>
          <SceneGonzales base={cuts.d} />
        </Scene>
        <Scene from={cuts.e} to={cuts.f}>
          <SceneOthers base={cuts.e} />
        </Scene>
        <Scene from={cuts.f} to={cuts.g}>
          <SceneSampler base={cuts.f} />
        </Scene>
        <Sequence from={cuts.g}>
          <SceneOutro />
        </Sequence>
      </AbsoluteFill>
      <Captions />
      <Vignette strength={0.6} />
      <Grain opacity={0.4} />
      <Sound />
    </AbsoluteFill>
  );
};
