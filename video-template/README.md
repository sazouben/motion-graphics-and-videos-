# Gabarits vidéo FODBITS

Deux gabarits de vidéos verticales (1080×1920, ~30 s) calqués sur les vidéos FODBITS que le directeur aime :
tes rushs en plein écran, une accroche en haut, des sous-titres en bas, des cotes avec flèche (φ13mm…) et le carton de fin FODBITS.

| Gabarit | `style` | Sous-titres | Accroche | Références |
|---|---|---|---|---|
| **A · Karaoké** | `"karaoke"` | texte blanc italique, un mot-clé en gros et en jaune | jaune, contour noir | « More Grip », « Stronger Grip Easier Operation » |
| **B · Encadré** | `"encadre"` | bandeau jaune, texte noir, FODBITS en rouge | jaune lumineux, arrondie | « Powerful Grip », « Strong Grip Ready for More », « Strong Grip Stable Drilling » |

Exemples prêts : `contenus/mandrin-13mm.json` (gabarit A) et `contenus/mandrin-16mm.json` (gabarit B).
Pour changer de gabarit, change juste `"style"`.

## Faire une vidéo

1. Une seule fois : `npm install`
2. Mets tes rushs dans `public/rushs/` (ex. `13mm-01.mp4`, `13mm-02.mp4`…).
3. Ouvre le fichier `contenus/…json` et remplis :
   - `titre.lignes` : les 2 lignes d'accroche ; `titre.duree` : combien de secondes elle reste
   - `rushs` : les clips mis bout à bout, avec `debut` (secondes à couper au début) et `duree`
   - `sousTitres` : les phrases dans l'ordre, chacune avec sa `duree` ; `motCle` = mot mis en avant (gabarit A)
   - `annotations` : les cotes (`texte`, `debut`, `duree`, position `x`/`y` en %, `fleche`, `cercle` rouge optionnel)
   - `son` (optionnel) : `voix` et/ou `musique` (fichiers dans `public/`), `sonDesRushs: true` pour garder le son d'atelier
   - `fin` : `marque`, `site`, et `logo` si tu as le fichier du logo (sinon le logo est redessiné en texte)
4. Rends : `npm run render:13` ou `npm run render:16` → la vidéo sort dans `out/`.

Pour régler les positions et les timings en direct : `npm run studio`.

## Règles de texte

- Les vidéos sont en anglais.
- Toujours **« virtually no tool slippage »**, jamais « no slippage ».

## Si le rendu ne trouve pas de navigateur

Remotion télécharge son propre Chrome au premier rendu. Si c'est bloqué :
`REMOTION_CHROME=/chemin/vers/chrome npm run render:13`

## Accélérer un passage

Préparer le passage accéléré avec ffmpeg (plus fiable que la vitesse dans Remotion), puis l'utiliser comme un rush normal :

```bash
ffmpeg -ss 8 -to 76.3 -i public/rushs/percage-26mm.mp4 -an -vf "setpts=PTS/2.71,fps=30" public/rushs/percage-26mm-accelere.mp4
```
