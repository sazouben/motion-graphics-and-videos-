import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { cssPolices } from "./polices";

// ============ Ce que tu remplis dans contenus/*.json ============

export type Style = "karaoke" | "encadre";

export type Rush = {
  fichier: string; // vidéo dans public/rushs/
  debut?: number; // secondes à sauter au début du fichier
  duree: number; // secondes gardées
  entree?: "coupe" | "zoom" | "cadre" | "carrousel" | "glisse" | "volets" | "nettete" | "iris" | "diagonale"; // transition d'arrivée : coupe sèche, zoom-flash, ou cadre incliné qui s'agrandit
};

export type SousTitre = {
  texte: string;
  motCle?: string; // style karaoké : le mot mis en avant (plus gros, jaune)
  duree: number; // secondes à l'écran ; les sous-titres s'enchaînent
  tempsMots?: number[]; // sous-titres dynamiques : début de chaque mot (s, depuis le début du sous-titre), calé sur la voix
};

export type Annotation = {
  texte: string; // ex. "φ13mm", "1–16mm"
  debut: number; // seconde d'apparition
  duree: number;
  x: number; // position du texte, en % de la largeur (0 = gauche)
  y: number; // position du texte, en % de la hauteur (0 = haut)
  fleche?: "bas-droite" | "bas-gauche" | "haut-droite" | "haut-gauche"; // flèche courbe depuis le texte
  cercle?: { x: number; y: number; taille?: number }; // cercle rouge dessiné autour d'un point (en %)
  cible?: { x: number; y: number }; // point visé (en %) : la flèche part du texte et finit pile dessus
};

export type Contenu = {
  style: Style;
  titre: { lignes: string[]; duree: number; taille?: number }; // taille : multiplicateur de la police (1 par défaut) // accroche en haut, dès la 1re seconde
  rushs: Rush[]; // mis bout à bout, dans l'ordre
  sousTitres: SousTitre[];
  debutSousTitres?: number; // seconde du 1er sous-titre (0,3 par défaut)
  sousTitresDynamiques?: boolean; // sous-titres dynamiques : morceaux courts qui s'enchaînent au rythme de la voix, mot prononcé en jaune
  sousTitresSobres?: boolean; // sous-titres sobres : phrases entières en blanc, police droite, sans mot-clé ni effet karaoké
  fondSousTitres?: boolean; // gabarit karaoké : bandeau sombre derrière les sous-titres pour qu'ils se lisent sur tous les fonds
  annotations?: Annotation[];
  son?: { voix?: string; debutVoix?: number; musique?: string; volumeMusique?: number; volumeMusiqueFin?: number; sonDesRushs?: boolean }; // musique plus forte sur le carton de fin
  fin: { duree: number; marque: string; site?: string; logo?: string; reflet?: boolean; sousTitres?: boolean }; // sousTitres : les sous-titres continuent sur le carton // reflet : éclat lumineux juste avant le carton // logo : image (le site n'est alors pas réécrit)
};

// ============ Réglages communs ============

export const FPS = 30;
const JAUNE = "#FFE600";
const ROUGE = "#E3262E";
const s = (secondes: number) => Math.round(secondes * FPS);

export const dureeTotale = (c: Contenu) => c.rushs.reduce((t, r) => t + s(r.duree), 0) + s(c.fin.duree);

const useU = () => {
  const { width } = useVideoConfig();
  return width / 720; // 1 unité = 1 px des vidéos de référence (720 px de large)
};

const nettoie = (m: string) => m.toLowerCase().replace(/[^\p{L}\p{N}φ–-]/gu, "");

// ============ Accroche du haut ============

const Titre: React.FC<{ c: Contenu }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const u = useU();
  const sortie = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });
  const karaoke = c.style === "karaoke";
  const t = c.titre.taille ?? 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 100 * u, opacity: sortie }}>
      {c.titre.lignes.map((ligne, i) => {
        const p = spring({ frame: frame - i * 5, fps, config: { damping: 11, stiffness: 140 } });
        const commun: React.CSSProperties = {
          transform: `scale(${0.6 + 0.4 * p})`,
          opacity: Math.min(1, p * 1.5),
          lineHeight: 1.12,
          whiteSpace: "nowrap",
        };
        return karaoke ? (
          <div
            key={i}
            style={{
              ...commun,
              fontFamily: "Poppins",
              fontStyle: "italic",
              fontWeight: 800,
              fontSize: 54 * u * t,
              letterSpacing: -1 * u,
              color: JAUNE,
              WebkitTextStroke: `${6 * u}px #000`,
              paintOrder: "stroke fill",
              textShadow: `0 ${4 * u}px ${6 * u}px rgba(0,0,0,0.45)`,
            }}
          >
            {ligne}
          </div>
        ) : (
          <div
            key={i}
            style={{
              ...commun,
              fontFamily: "Lilita One",
              fontSize: 76 * u * t,
              color: "#FFF27A",
              WebkitTextStroke: `${8 * u}px #2A2200`,
              paintOrder: "stroke fill",
              textShadow: `0 0 ${10 * u}px ${JAUNE}, 0 0 ${18 * u}px ${JAUNE}AA`,
            }}
          >
            {ligne}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ============ Sous-titres ============

const SousTitreKaraoke: React.FC<{ st: SousTitre; marque: string; fond?: boolean }> = ({ st, marque, fond }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useU();
  const cle = nettoie(st.motCle ?? "");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 175 * u }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          maxWidth: 600 * u,
          gap: `0 ${10 * u}px`,
          ...(fond
            ? {
                background: "rgba(0,0,0,0.62)",
                borderRadius: 14 * u,
                padding: `${6 * u}px ${18 * u}px ${10 * u}px`,
                opacity: Math.min(1, frame / 4),
              }
            : {}),
        }}
      >
        {st.texte.split(" ").map((mot, i) => {
          const estCle = cle !== "" && nettoie(mot) === cle;
          const estMarque = nettoie(mot) === nettoie(marque);
          const p = spring({ frame: frame - i * 2, fps, config: { damping: 11, stiffness: 220 } });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontFamily: "Barlow Condensed",
                fontStyle: "italic",
                fontWeight: estCle || estMarque ? 800 : 600,
                fontSize: (estCle ? 66 : 44) * u,
                color: estMarque ? ROUGE : estCle ? JAUNE : "#FFFFFF",
                WebkitTextStroke: `${(estCle ? 5 : 4) * u}px #141414`,
                paintOrder: "stroke fill",
                transform: `scale(${estCle ? 0.6 + 0.4 * p : 0.9 + 0.1 * p})`,
                opacity: Math.min(1, p * 1.6),
                textShadow: `0 ${3 * u}px ${4 * u}px rgba(0,0,0,0.5)`,
                lineHeight: 1.15,
              }}
            >
              {mot}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Sous-titres sobres : la phrase entière apparaît en fondu, police droite blanche sur un bandeau sombre discret.
const SousTitreSobre: React.FC<{ st: SousTitre }> = ({ st }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const u = useU();
  const entree = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 2) });
  const sortie = interpolate(frame, [durationInFrames - 4, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 170 * u }}>
      <div
        style={{
          maxWidth: 580 * u,
          textAlign: "center",
          fontFamily: "Poppins",
          fontWeight: 600,
          fontSize: 29 * u,
          lineHeight: 1.35,
          color: "#fff",
          background: "rgba(0,0,0,0.58)",
          borderRadius: 10 * u,
          padding: `${8 * u}px ${18 * u}px`,
          opacity: entree * sortie,
          transform: `translateY(${(1 - entree) * 10 * u}px)`,
        }}
      >
        {st.texte}
      </div>
    </AbsoluteFill>
  );
};

// Sous-titres dynamiques : la phrase est découpée en morceaux de 2 à 4 mots qui s'enchaînent ;
// le temps de chaque mot est estimé d'après sa longueur dans la durée de la phrase, et le mot en cours passe en jaune.
const morceaux = (mots: string[]): number[][] => {
  const groupes: number[][] = [];
  let g: number[] = [];
  mots.forEach((m, i) => {
    g.push(i);
    const fin = /[,.:;!?—]$/.test(m) || m === "—";
    if ((fin && g.length >= 2) || g.length === 4) {
      groupes.push(g);
      g = [];
    }
  });
  if (g.length) groupes.push(g);
  // un mot resté seul à la fin rejoint le morceau précédent
  if (groupes.length > 1 && groupes[groupes.length - 1].length === 1) groupes[groupes.length - 2].push(...groupes.pop()!);
  return groupes;
};

const SousTitreDynamique: React.FC<{ st: SousTitre }> = ({ st }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const u = useU();
  const mots = st.texte.split(" ");
  const poids = mots.map((m) => m.replace(/[^\p{L}\p{N}]/gu, "").length + 2);
  const total = poids.reduce((a, b) => a + b, 0);
  const debuts: number[] = [];
  if (st.tempsMots && st.tempsMots.length === mots.length) st.tempsMots.forEach((t) => debuts.push(t * fps));
  else poids.reduce((acc, p) => (debuts.push(acc), acc + (p / total) * durationInFrames), 0);
  let courant = 0;
  debuts.forEach((d, i) => { if (frame >= d) courant = i; });
  const groupes = morceaux(mots);
  const gi = Math.max(0, groupes.findIndex((g) => g.includes(courant)));
  const groupe = groupes[gi];
  const debutGroupe = debuts[groupe[0]];
  const entree = interpolate(frame - debutGroupe, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 2) });
  const sortie = interpolate(frame, [durationInFrames - 3, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 175 * u }}>
      <div
        key={gi}
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: `0 ${9 * u}px`,
          maxWidth: 600 * u,
          background: "rgba(0,0,0,0.58)",
          borderRadius: 10 * u,
          padding: `${8 * u}px ${18 * u}px`,
          opacity: entree * sortie,
          transform: `translateY(${(1 - entree) * 14 * u}px)`,
        }}
      >
        {groupe.map((i) => {
          const actif = i === courant;
          const p = spring({ frame: frame - debuts[i], fps, config: { damping: 14, stiffness: 260 } });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontFamily: "Poppins",
                fontWeight: 600,
                fontSize: 36 * u,
                lineHeight: 1.3,
                color: actif ? JAUNE : "#fff",
                transform: `scale(${actif ? 1 + 0.06 * p : 1})`,
              }}
            >
              {mots[i]}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SousTitreEncadre: React.FC<{ st: SousTitre; marque: string }> = ({ st, marque }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useU();
  const p = spring({ frame, fps, config: { damping: 14, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 130 * u }}>
      <div
        style={{
          background: JAUNE,
          borderRadius: 14 * u,
          padding: `${12 * u}px ${20 * u}px`,
          maxWidth: 560 * u,
          textAlign: "center",
          fontFamily: "Poppins",
          fontWeight: 600,
          fontSize: 27 * u,
          lineHeight: 1.3,
          color: "#111",
          transform: `scale(${0.85 + 0.15 * p})`,
          opacity: Math.min(1, p * 2),
          boxShadow: `0 ${4 * u}px ${12 * u}px rgba(0,0,0,0.25)`,
        }}
      >
        {st.texte.split(" ").map((mot, i) =>
          nettoie(mot) === nettoie(marque) ? (
            <span key={i} style={{ color: ROUGE, fontStyle: "italic", fontWeight: 700, textDecoration: "underline" }}>
              {mot}{" "}
            </span>
          ) : (
            <span key={i}>{mot} </span>
          ),
        )}
      </div>
    </AbsoluteFill>
  );
};

// ============ Annotations (cote + flèche, cercle rouge) ============

const chemins: Record<NonNullable<Annotation["fleche"]>, string> = {
  "bas-droite": "M 5 5 Q 70 10 90 85",
  "bas-gauche": "M 95 5 Q 30 10 10 85",
  "haut-droite": "M 5 95 Q 70 90 90 15",
  "haut-gauche": "M 95 95 Q 30 90 10 15",
};

// Cote avec flèche courbe qui part du texte et finit pile sur le point visé (style des références).
const AnnotationCible: React.FC<{ a: Annotation & { cible: { x: number; y: number } }; style: Style }> = ({ a, style }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const u = useU();
  const p = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const trace = interpolate(frame, [5, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sortie = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });
  const tx = (a.x / 100) * width;
  const ty = (a.y / 100) * height;
  const cx = (a.cible.x / 100) * width;
  const cy = (a.cible.y / 100) * height;
  // départ sous le texte, vers la cible ; courbe vers l'extérieur
  const sx = tx + Math.sign(cx - tx) * 10 * u;
  const sy = ty + 28 * u;
  const qx = sx + (cx - sx) * 0.15;
  const qy = cy - (cy - sy) * 0.15;
  const ang = Math.atan2(cy - qy, cx - qx);
  const tete = 14 * u;
  const karaoke = style === "karaoke";
  return (
    <AbsoluteFill style={{ opacity: sortie }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <path
          d={`M ${sx} ${sy} Q ${qx} ${qy} ${cx} ${cy}`}
          fill="none"
          stroke={JAUNE}
          strokeWidth={(karaoke ? 3.5 : 5) * u}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - trace}
          style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.7))" }}
        />
        {trace > 0.97 ? (
          <path
            d={`M ${cx} ${cy} L ${cx - tete * Math.cos(ang - 0.45)} ${cy - tete * Math.sin(ang - 0.45)} L ${cx - tete * Math.cos(ang + 0.45)} ${cy - tete * Math.sin(ang + 0.45)} Z`}
            fill={JAUNE}
            style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.7))" }}
          />
        ) : null}
      </svg>
      <div
        style={{
          position: "absolute",
          left: tx,
          top: ty,
          transform: `translate(-50%, -50%) scale(${p})`,
          fontFamily: karaoke ? "Poppins" : "Poppins",
          fontStyle: "italic",
          fontWeight: 800,
          fontSize: (karaoke ? 46 : 40) * u,
          color: JAUNE,
          WebkitTextStroke: karaoke ? `${5 * u}px #141414` : undefined,
          paintOrder: "stroke fill",
          whiteSpace: "nowrap",
          textShadow: `0 ${2 * u}px ${3 * u}px rgba(0,0,0,0.7)`,
        }}
      >
        {a.texte}
      </div>
    </AbsoluteFill>
  );
};

const AnnotationVue: React.FC<{ a: Annotation }> = ({ a }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const u = useU();
  const p = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });
  const trace = interpolate(frame, [4, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sortie = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });
  const tx = (a.x / 100) * width;
  const ty = (a.y / 100) * height;
  const taille = 70 * u;
  const vers = a.fleche ?? "bas-droite";
  const fx = vers.endsWith("droite") ? tx : tx - taille;
  const fy = vers.startsWith("bas") ? ty + 22 * u : ty - taille - 22 * u;
  return (
    <AbsoluteFill style={{ opacity: sortie }}>
      <div
        style={{
          position: "absolute",
          left: tx,
          top: ty,
          transform: `translate(-50%, -50%) scale(${p})`,
          fontFamily: "Poppins",
          fontStyle: "italic",
          fontWeight: 700,
          fontSize: 40 * u,
          color: JAUNE,
          whiteSpace: "nowrap",
          textShadow: `0 ${2 * u}px ${3 * u}px rgba(0,0,0,0.7)`,
        }}
      >
        {a.texte}
      </div>
      {a.fleche ? (
        <svg style={{ position: "absolute", left: fx, top: fy, overflow: "visible" }} width={taille} height={taille} viewBox="0 0 100 100">
          <defs>
            <marker id="pointe" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill={JAUNE} />
            </marker>
          </defs>
          <path
            d={chemins[vers]}
            fill="none"
            stroke={JAUNE}
            strokeWidth={7}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - trace}
            markerEnd={trace > 0.95 ? "url(#pointe)" : undefined}
            style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.6))" }}
          />
        </svg>
      ) : null}
      {a.cercle ? (
        <svg
          style={{ position: "absolute", left: (a.cercle.x / 100) * width, top: (a.cercle.y / 100) * height, overflow: "visible" }}
          width={1}
          height={1}
        >
          <ellipse
            cx={0}
            cy={0}
            rx={(a.cercle.taille ?? 60) * u}
            ry={(a.cercle.taille ?? 60) * u * 0.62}
            fill="none"
            stroke={ROUGE}
            strokeWidth={5 * u}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - trace}
            transform="rotate(-8)"
          />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// ============ Carton de fin ============

const Fin: React.FC<{ c: Contenu }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useU();
  const p = spring({ frame, fps, config: { damping: 13, stiffness: 120 } });
  const site = interpolate(frame, [10, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", alignItems: "center", justifyContent: "center", gap: 14 * u }}>
      {c.fin.logo ? (
        <div style={{ position: "relative", width: 480 * u, transform: `scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 1.4), overflow: "hidden" }}>
          <Img src={staticFile(c.fin.logo)} style={{ width: "100%", display: "block" }} />
          {/* reflet lumineux qui balaie le logo */}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: "35%",
              left: `${interpolate(frame, [12, 34], [-50, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`,
              background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.45), transparent)",
            }}
          />
        </div>
      ) : (
        <div
          style={{
            background: ROUGE,
            color: "#fff",
            fontFamily: "Oswald",
            fontWeight: 600,
            fontSize: 52 * u,
            letterSpacing: 1 * u,
            padding: `${4 * u}px ${22 * u}px`,
            transform: `scale(${p})`,
            position: "relative",
          }}
        >
          {c.fin.marque}
          <span style={{ position: "absolute", top: -14 * u, right: -22 * u, fontSize: 20 * u }}>®</span>
        </div>
      )}
      {c.fin.site && !c.fin.logo ? (
        <div style={{ color: "#fff", fontFamily: "Poppins", fontWeight: 600, fontSize: 24 * u, opacity: site }}>{c.fin.site}</div>
      ) : null}
    </AbsoluteFill>
  );
};

// ============ Rushs et transitions ============

const RushVue: React.FC<{ r: Rush; son: boolean }> = ({ r, son }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const u = useU();
  const entree = r.entree ?? "zoom";
  const pousse = interpolate(frame, [0, durationInFrames], [1, 1.03]); // très léger travelling avant continu
  const zoom = entree === "zoom" ? interpolate(frame, [0, 7], [1.18, 1], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) }) : 1;
  const flou = entree === "zoom" ? interpolate(frame, [0, 6], [14, 0], { extrapolateRight: "clamp" }) : 0;
  const flash = entree === "zoom" ? interpolate(frame, [0, 5], [0.55, 0], { extrapolateRight: "clamp" }) : 0;
  // Cadre incliné : le plan arrive dans un cadre blanc penché qui s'agrandit jusqu'au plein écran.
  const c = entree === "cadre" ? interpolate(frame, [0, 16], [0, 1], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) }) : 1;
  const echelle = 0.62 + 0.38 * c;
  const angle = -7 * (1 - c);
  const video = (
    <OffthreadVideo
      src={staticFile(r.fichier)}
      startFrom={s(r.debut ?? 0)}
      muted={!son}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
  if (entree === "carrousel") {
    // Ouverture façon référence : trois vignettes cadrées de blanc défilent sur un fond flou noir et blanc,
    // puis celle du milieu s'agrandit jusqu'au plein écran.
    const g = interpolate(frame, [16, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
    const decalage = interpolate(frame, [0, 18], [0.62, 0], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 2) });
    const vignette = (dx: number, centre: boolean) => (
      <AbsoluteFill
        key={dx}
        style={{
          transform: `translateX(${(dx + decalage) * 100}%) scale(${centre ? 0.56 + 0.44 * g : 0.56})`,
          border: g < 1 ? `${6 * u * (centre ? 1 - g : 1)}px solid #fff` : undefined,
          overflow: "hidden",
          opacity: centre ? 1 : 1 - g,
        }}
      >
        <AbsoluteFill style={{ transform: `scale(${pousse})` }}>{video}</AbsoluteFill>
      </AbsoluteFill>
    );
    return (
      <AbsoluteFill style={{ backgroundColor: "#111" }}>
        <AbsoluteFill style={{ filter: `grayscale(1) blur(${6 * u}px)`, opacity: 1 - g, transform: "scale(1.1)" }}>{video}</AbsoluteFill>
        {g < 1 ? vignette(-0.62, false) : null}
        {g < 1 ? vignette(0.62, false) : null}
        {vignette(0, true)}
      </AbsoluteFill>
    );
  }
  if (entree === "diagonale") {
    // Diagonale : une bande jaune inclinée balaie l'écran de gauche à droite et découvre le plan derrière elle.
    const p = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp", easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) });
    const haut = -10 + p * 150; // bord supérieur de la bande, en % de la largeur
    const bas = haut - 40; // bord inférieur, décalé pour l'inclinaison
    const l = 7; // épaisseur de la bande
    return (
      <AbsoluteFill style={{ backgroundColor: "#0d0d0d", overflow: "hidden" }}>
        <AbsoluteFill style={{ clipPath: p < 1 ? `polygon(0 0, ${haut}% 0, ${bas}% 100%, 0 100%)` : undefined, transform: `scale(${pousse})` }}>{video}</AbsoluteFill>
        {p < 1 ? <AbsoluteFill style={{ backgroundColor: JAUNE, clipPath: `polygon(${haut}% 0, ${haut + l}% 0, ${bas + l}% 100%, ${bas}% 100%)` }} /> : null}
      </AbsoluteFill>
    );
  }
  if (entree === "iris") {
    // Iris : le plan s'ouvre en cercle depuis le centre, bordé d'un anneau jaune qui s'efface une fois l'écran rempli.
    const p = interpolate(frame, [0, 22], [0, 1], { extrapolateRight: "clamp", easing: (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2) });
    const r = p * 82; // en % de la diagonale normalisée (même référence pour clip-path et SVG)
    const anneau = interpolate(frame, [18, 26], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <AbsoluteFill style={{ backgroundColor: "#0d0d0d" }}>
        <AbsoluteFill style={{ clipPath: p < 1 ? `circle(${r}% at 50% 45%)` : undefined, transform: `scale(${pousse * (1.06 - 0.06 * p)})` }}>{video}</AbsoluteFill>
        {anneau > 0 ? (
          <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle cx="50%" cy="45%" r={`${r}%`} fill="none" stroke={JAUNE} strokeWidth={6 * u} opacity={anneau} />
          </svg>
        ) : null}
      </AbsoluteFill>
    );
  }
  if (entree === "nettete") {
    // Mise au point : le plan sort du noir, flou et légèrement trop près, puis devient net en reculant doucement.
    const p = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
    return (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <AbsoluteFill style={{ opacity: Math.min(1, p * 2.5), transform: `scale(${pousse * (1.1 - 0.1 * p)})`, filter: p < 1 ? `blur(${(1 - p) * 22 * u}px) brightness(${0.7 + 0.3 * p})` : undefined }}>{video}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (entree === "volets") {
    // Volets : le plan arrive en 4 bandes verticales qui glissent en alternance du haut et du bas,
    // séparées par de fines lignes jaunes, puis se referment en plein écran.
    const n = 4;
    const bandes = Array.from({ length: n }, (_, i) => {
      const p = interpolate(frame, [i * 3, i * 3 + 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
      const sens = i % 2 === 0 ? -1 : 1;
      return (
        <AbsoluteFill key={i} style={{ clipPath: `inset(0 ${(n - 1 - i) * (100 / n)}% 0 ${i * (100 / n)}%)`, transform: `translateY(${sens * p * 100}%)` }}>
          <AbsoluteFill style={{ transform: `scale(${pousse})` }}>{video}</AbsoluteFill>
        </AbsoluteFill>
      );
    });
    const lignes = interpolate(frame, [12, 22], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <AbsoluteFill style={{ backgroundColor: "#111", overflow: "hidden" }}>
        {bandes}
        {lignes > 0
          ? Array.from({ length: n - 1 }, (_, i) => (
              <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${(i + 1) * (100 / n)}%`, width: 5 * u * lignes, marginLeft: -2.5 * u * lignes, backgroundColor: JAUNE, opacity: lignes }} />
            ))
          : null}
      </AbsoluteFill>
    );
  }
  if (entree === "glisse") {
    // Glissé rapide (whip) : le plan arrive de la droite avec un flou de mouvement.
    const g = interpolate(frame, [0, 8], [1, 0], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
    return (
      <AbsoluteFill style={{ backgroundColor: "#111", overflow: "hidden" }}>
        <AbsoluteFill style={{ filter: `blur(${40 * u}px)`, transform: `translateX(${-g * 30}%) scale(1.2)` }}>{video}</AbsoluteFill>
        <AbsoluteFill style={{ transform: `translateX(${g * 100}%) scale(${pousse})`, filter: g > 0.02 ? `blur(${g * 30 * u}px)` : undefined }}>{video}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${echelle}) rotate(${angle}deg)`,
          border: c < 1 ? `${8 * u * (1 - c) + 2 * u}px solid #fff` : undefined,
          overflow: "hidden",
          boxShadow: c < 1 ? "0 20px 60px rgba(0,0,0,0.6)" : undefined,
        }}
      >
        <AbsoluteFill style={{ transform: `scale(${pousse * zoom})`, filter: flou ? `blur(${flou * u}px)` : undefined }}>
          <OffthreadVideo
            src={staticFile(r.fichier)}
            startFrom={s(r.debut ?? 0)}
            muted={!son}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      </AbsoluteFill>
      {flash > 0 ? <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};

// Éclat lumineux qui traverse l'image juste avant le carton de fin.
const Reflet: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const x = interpolate(frame, [0, 15], [-0.3, 1.3]) * width;
  const force = interpolate(frame, [0, 7, 9, 15], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse ${width * 0.5}px ${height * 0.18}px at ${x}px ${height * 0.42}px, rgba(255,255,255,${0.95 * force}), rgba(180,220,255,${0.35 * force}) 40%, transparent 70%)`,
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: interpolate(frame, [7, 9, 13], [0, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};

// ============ Montage ============

export const Video: React.FC<Contenu> = (c) => {
  const { durationInFrames } = useVideoConfig();
  const finDebut = durationInFrames - s(c.fin.duree);
  let tRush = 0;
  let tSt = s(c.debutSousTitres ?? 0.3);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <style>{cssPolices}</style>

      {c.rushs.map((r, i) => {
        const from = tRush;
        tRush += s(r.duree);
        return (
          <Sequence key={`r${i}`} from={from} durationInFrames={s(r.duree)}>
            <RushVue r={r} son={!!c.son?.sonDesRushs} />
          </Sequence>
        );
      })}

      <Sequence from={finDebut}>
        <Fin c={c} />
      </Sequence>

      <Sequence durationInFrames={Math.min(s(c.titre.duree), finDebut)}>
        <Titre c={c} />
      </Sequence>

      {c.sousTitres.map((st, i) => {
        const from = tSt;
        tSt += s(st.duree);
        const limite = c.fin.sousTitres ? durationInFrames : finDebut;
        if (from >= limite) return null;
        return (
          <Sequence key={`s${i}`} from={from} durationInFrames={Math.min(s(st.duree), limite - from)}>
            {c.sousTitresDynamiques ? <SousTitreDynamique st={st} /> : c.sousTitresSobres ? <SousTitreSobre st={st} /> : c.style === "karaoke" ? <SousTitreKaraoke st={st} marque={c.fin.marque} fond={c.fondSousTitres} /> : <SousTitreEncadre st={st} marque={c.fin.marque} />}
          </Sequence>
        );
      })}

      {(c.annotations ?? []).map((a, i) => (
        <Sequence key={`a${i}`} from={s(a.debut)} durationInFrames={s(a.duree)}>
          {a.cible ? <AnnotationCible a={{ ...a, cible: a.cible }} style={c.style} /> : <AnnotationVue a={a} />}
        </Sequence>
      ))}


      {c.fin.reflet ? (
        <Sequence from={finDebut - 9} durationInFrames={16}>
          <Reflet />
        </Sequence>
      ) : null}

      {c.son?.voix ? (
        <Sequence from={s(c.son.debutVoix ?? 0)}>
          <Audio src={staticFile(c.son.voix)} />
        </Sequence>
      ) : null}
      {c.son?.musique ? (
        <Audio
          src={staticFile(c.son.musique)}
          volume={(f) =>
            interpolate(f, [finDebut - 10, finDebut + 5], [c.son?.volumeMusique ?? 0.2, c.son?.volumeMusiqueFin ?? c.son?.volumeMusique ?? 0.2], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      ) : null}
    </AbsoluteFill>
  );
};
