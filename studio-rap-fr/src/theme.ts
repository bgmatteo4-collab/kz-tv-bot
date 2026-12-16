import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import {continueRender, delayRender} from 'remotion';

// Palette « sépia » tirée de la direction artistique de MEMENTO MORI.
export const C = {
  bg: '#110d0a',
  ink: '#f2e8d8',
  inkDark: '#1b140e',
  paper: '#e9ddc7',
  paperEdge: '#d6c5a6',
  mute: '#8c7c66',
  muteDark: '#7a6a55',
  ember: '#e48a4b',
  emberDeep: '#a4502a',
  line: 'rgba(242,232,216,0.18)',
};

export const F = {
  serif: '"Instrument Serif", Georgia, serif',
  sans: 'Inter, system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
};

// Le rendu attend que toutes les polices soient chargées.
if (typeof document !== 'undefined') {
  const handle = delayRender('Chargement des polices');
  Promise.all([
    document.fonts.load('400 100px "Instrument Serif"'),
    document.fonts.load('italic 400 100px "Instrument Serif"'),
    document.fonts.load('400 40px Inter'),
    document.fonts.load('500 40px Inter'),
    document.fonts.load('600 40px Inter'),
    document.fonts.load('400 40px "JetBrains Mono"'),
    document.fonts.load('500 40px "JetBrains Mono"'),
  ])
    .then(() => continueRender(handle))
    .catch(() => continueRender(handle));
}
