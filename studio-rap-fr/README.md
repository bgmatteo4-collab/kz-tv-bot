# Studio rap FR — animations

Animations motion design du compte TikTok rap FR, codées avec [Remotion](https://www.remotion.dev).

## Contenu

- `src/scenes/MementoMori.tsx` : animation test de 15 secondes sur la mixtape *MEMENTO MORI* de Josman (le message caché dans la tracklist).
- `src/components/` : briques réutilisables (cadran d'horloge, grain de pellicule, poussière, vignettage).
- `public/sfx/` : sons fabriqués maison avec ffmpeg, sans droits d'auteur.
- `tools/voice_from_png.py` : récupère un enregistrement vocal stocké par le tableau de bord.

## Commandes

```bash
npm install
npm run studio                       # aperçu interactif
npx remotion render src/index.ts JosmanMementoMori out/josman.mp4
```
