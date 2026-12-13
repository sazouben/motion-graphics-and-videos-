# Beyond Auto Parts / KOPPEL : Reel 2D (9:16)

Reel Instagram en motion design 2D (Remotion), 1080x1920, 30 i/s, ~47 s.

## Rendu

```bash
npm install
npx remotion render BeyondReel out/beyond-auto-parts-reel.mp4 \
  --browser-executable=/opt/pw-browsers/chromium_headless_shell --crf=18
```

Aperçu interactif : `npm run dev`.

## Paramètres (props de la composition)

| Prop        | Rôle                                                    |
| ----------- | ------------------------------------------------------- |
| `captions`  | Sous-titres darija du VO (true par défaut)              |
| `voiceover` | Fichier audio du VO dans `public/` (ex. `vo.mp3`)       |
| `music`     | Musique de fond dans `public/` (volume 0.18)            |
| `whatsapp`  | Numéro affiché sur l'écran de fin                       |

Exemple : `--props='{"voiceover":"vo.mp3","whatsapp":"05 55 12 34 56"}'`

## Synchronisation au voice-over

Le découpage est dans `src/Root.tsx` (`SCENES` et `CAPTIONS`, en images à 30 i/s).
Les timings actuels sont estimés ; une fois le VO enregistré, recaler ces valeurs.

## Éléments provisoires

- Logo Beyond Auto Parts (`BeyondMark` dans `src/components/art.tsx`) et wordmark KOPPEL.
- Numéro WhatsApp.
