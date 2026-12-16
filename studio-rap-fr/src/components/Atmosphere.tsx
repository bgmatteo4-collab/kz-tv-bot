import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {C} from '../theme';

// Grain argentique animé « en deux » (change toutes les 2 images), comme une pellicule.
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.55}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 12;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'soft-light', opacity}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.72}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 85% 70% at 50% 44%, transparent 45%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

// Fond chaud et lueur de braise qui respire doucement.
export const Backdrop: React.FC<{glow?: number}> = ({glow = 1}) => {
  const frame = useCurrentFrame();
  const gx = 540 + Math.sin(frame / 70) * 120;
  const gy = 760 + Math.cos(frame / 90) * 90;
  return (
    <AbsoluteFill style={{background: `radial-gradient(130% 85% at 50% 38%, #2b2018 0%, ${C.bg} 58%, #070504 100%)`}}>
      <div
        style={{
          position: 'absolute',
          left: gx - 520,
          top: gy - 520,
          width: 1040,
          height: 1040,
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(228,138,75,${0.16 * glow}) 0%, rgba(228,138,75,0) 62%)`,
          filter: 'blur(30px)',
        }}
      />
    </AbsoluteFill>
  );
};

// Poussière / sable qui tombe lentement : le temps qui passe.
export const Dust: React.FC<{amount?: number; count?: number}> = ({amount = 1, count = 70}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(count).fill(0).map((_, i) => {
        const x0 = random(`x${i}`) * 1080;
        const y0 = random(`y${i}`) * 2000;
        const speed = 0.6 + random(`s${i}`) * 1.8;
        const size = 1.5 + random(`r${i}`) * 3.2;
        const alpha = (0.12 + random(`a${i}`) * 0.4) * amount;
        const y = ((y0 + frame * speed) % 2040) - 60;
        const x = x0 + Math.sin(frame / (40 + random(`w${i}`) * 60) + i) * 14;
        const twinkle = interpolate(Math.sin(frame / 9 + i * 1.7), [-1, 1], [0.55, 1]);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: C.paper,
              opacity: alpha * twinkle,
              filter: size > 3.6 ? 'blur(1.2px)' : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
