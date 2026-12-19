# Gabarit vidéo réutilisable

Une vidéo motion graphics courte (intro logo, 3 messages, fin avec bouton), en trois formats.
Tu ne touches qu'à **`contenu.json`** et au dossier **`public/`**.

## En 3 étapes

1. **Installe** (une seule fois) : `npm install`
2. **Modifie `contenu.json`** :
   - `couleurs` : fond, texte, accent (codes hex)
   - `logo` : nom du fichier mis dans `public/` (svg ou png)
   - `intro`, `scenes`, `fin` : tes textes. `motCle` = le mot qui passe en couleur d'accent
   - `rush` (optionnel, par scène) : une vidéo mise dans `public/`, jouée en fond de la scène
   - `dureeParScene` : en secondes
3. **Rends la vidéo** :
   - `npm run render` → vertical 1080×1920 (Reels, TikTok, Shorts)
   - `npm run render:carre` → carré 1080×1080
   - `npm run render:paysage` → paysage 1920×1080

Le fichier sort dans `out/`. Pour voir et ajuster en direct : `npm run studio`.

## Exemple de scène avec rush

```json
{ "texte": "On t'emmène en coulisses", "motCle": "coulisses", "rush": "rush-01.mp4" }
```

## Si le rendu ne trouve pas de navigateur

Remotion télécharge son propre Chrome au premier rendu. Si c'est bloqué, indique un Chrome local :
`REMOTION_CHROME=/chemin/vers/chrome npm run render`
