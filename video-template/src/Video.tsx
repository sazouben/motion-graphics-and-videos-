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
  entree?: "coupe" | "zoom" | "cadre"; // transition d'arrivée : coupe sèche, zoom-flash, ou cadre incliné qui s'agrandit
};

export type SousTitre = {
  texte: string;
  motCle?: string; // style karaoké : le mot mis en avant (plus gros, jaune)
  duree: number; // secondes à l'écran ; les sous-titres s'enchaînent
};

export type Annotation = {
  texte: string; // ex. "φ13mm", "1–16mm"
  debut: number; // seconde d'apparition
  duree: number;
  x: number; // position du texte, en % de la largeur (0 = gauche)
  y: number; // position du texte, en % de la hauteur (0 = haut)
  fleche?: "bas-droite" | "bas-gauche" | "haut-droite" | "haut-gauche"; // flèche courbe depuis le texte
  cercle?: { x: number; y: number; taille?: number }; // cercle rouge dessiné autour d'un point (en %)
};

export type Contenu = {
  style: Style;
  titre: { lignes: string[]; duree: number }; // accroche en haut, dès la 1re seconde
  rushs: Rush[]; // mis bout à bout, dans l'ordre
  sousTitres: SousTitre[];
  debutSousTitres?: number; // seconde du 1er sous-titre (0,3 par défaut)
  annotations?: Annotation[];
  son?: { voix?: string; musique?: string; volumeMusique?: number; volumeMusiqueFin?: number; sonDesRushs?: boolean }; // musique plus forte sur le carton de fin
  fin: { duree: number; marque: string; site?: string; logo?: string }; // logo : image (le site n'est alors pas réécrit)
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
              fontSize: 54 * u,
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
              fontSize: 76 * u,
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

const SousTitreKaraoke: React.FC<{ st: SousTitre }> = ({ st }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useU();
  const cle = nettoie(st.motCle ?? "");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 250 * u }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", maxWidth: 560 * u, gap: `0 ${9 * u}px` }}>
        {st.texte.split(" ").map((mot, i) => {
          const estCle = cle !== "" && nettoie(mot) === cle;
          const p = spring({ frame: frame - i * 2, fps, config: { damping: 12, stiffness: 200 } });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontFamily: "Oswald",
                fontWeight: estCle ? 700 : 500,
                fontSize: (estCle ? 46 : 29) * u,
                color: estCle ? JAUNE : "#FFFFFF",
                transform: `skewX(-10deg) scale(${estCle ? 0.7 + 0.3 * p : 1})`,
                opacity: p,
                textShadow: `0 ${2 * u}px ${2 * u}px #000, 0 0 ${6 * u}px rgba(0,0,0,0.8)`,
                lineHeight: 1.25,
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

      <Sequence durationInFrames={Math.min(s(c.titre.duree), finDebut)}>
        <Titre c={c} />
      </Sequence>

      {c.sousTitres.map((st, i) => {
        const from = tSt;
        tSt += s(st.duree);
        if (from >= finDebut) return null;
        return (
          <Sequence key={`s${i}`} from={from} durationInFrames={Math.min(s(st.duree), finDebut - from)}>
            {c.style === "karaoke" ? <SousTitreKaraoke st={st} /> : <SousTitreEncadre st={st} marque={c.fin.marque} />}
          </Sequence>
        );
      })}

      {(c.annotations ?? []).map((a, i) => (
        <Sequence key={`a${i}`} from={s(a.debut)} durationInFrames={s(a.duree)}>
          <AnnotationVue a={a} />
        </Sequence>
      ))}

      <Sequence from={finDebut}>
        <Fin c={c} />
      </Sequence>

      {c.son?.voix ? <Audio src={staticFile(c.son.voix)} /> : null}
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
