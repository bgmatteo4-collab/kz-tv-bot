# Studio rap FR — animations

Animations motion design du compte TikTok rap FR, codées avec [Remotion](https://www.remotion.dev).

## Contenu

- `src/scenes/MementoMori.tsx` : animation test de 15 secondes sur la mixtape *MEMENTO MORI* de Josman (le message caché dans la tracklist).
- `src/components/` : briques réutilisables (cadran d'horloge, grain de pellicule, poussière, vignettage).
- `public/sfx/` : sons fabriqués maison avec ffmpeg, sans droits d'auteur.
- `src/scenes/JeanJassKoul.tsx` : vidéo JeanJass, *KOUL* et le beatmaker caché (90 s, voix clonée, sous-titres mot à mot).
- `tools/voice_from_png.py` : récupère un enregistrement vocal stocké par le tableau de bord.
- `tools/clone_voice.py`, `tools/build_voiceover.py`, `tools/transcribe.py` : voix clonée, assemblage et timing des mots.
- `tools/check_glitches.py` : repère les images cassées dans un rendu.

## Commandes

```bash
npm install
npx remotion browser ensure          # navigateur de rendu officiel (évite les images cassées)
npm run studio                       # aperçu interactif
npx remotion render src/index.ts JeanJassKoul out/jeanjass-koul.mp4
python tools/check_glitches.py out/jeanjass-koul.mp4   # contrôle image par image
```
