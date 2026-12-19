import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type Scene = {
  texte: string;
  motCle?: string; // mot affiché en couleur d'accent
  rush?: string; // fichier vidéo dans public/ (optionnel), joué en fond de la scène
};

export type Contenu = {
  couleurs: { fond: string; texte: string; accent: string };
  police: string;
  logo?: string; // fichier dans public/ (svg, png…)
  dureeParScene: number; // en secondes
  intro: { titre: string; sousTitre?: string };
  scenes: Scene[];
  fin: { texte: string; bouton?: string };
};

const TRANSITION = 8; // images de chevauchement entre scènes

export const dureeTotale = (c: Contenu, fps: number) =>
  Math.round(c.dureeParScene * fps) * (c.scenes.length + 2);

const useEntree = (delai = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delai, fps, config: { damping: 14, stiffness: 120 } });
};

const useSortie = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return interpolate(frame, [durationInFrames - TRANSITION, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

const Logo: React.FC<{ fichier?: string; taille: number; delai?: number }> = ({ fichier, taille, delai = 0 }) => {
  const p = useEntree(delai);
  if (!fichier) return null;
  return (
    <Img
      src={staticFile(fichier)}
      style={{ width: taille, height: taille, objectFit: "contain", transform: `scale(${p}) rotate(${(1 - p) * -20}deg)` }}
    />
  );
};

// Texte qui apparaît mot par mot ; le mot-clé prend la couleur d'accent.
const TexteAnime: React.FC<{ texte: string; motCle?: string; c: Contenu; taille: number }> = ({ texte, motCle, c, taille }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${taille * 0.28}px`, maxWidth: "86%" }}>
      {texte.split(" ").map((mot, i) => {
        const p = spring({ frame: frame - i * 3, fps, config: { damping: 16, stiffness: 160 } });
        const estCle = motCle && mot.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "") === motCle.toLowerCase();
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontSize: taille,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              color: estCle ? c.couleurs.accent : c.couleurs.texte,
              opacity: p,
              transform: `translateY(${(1 - p) * 40}px)`,
            }}
          >
            {mot}
          </span>
        );
      })}
    </div>
  );
};

const Fond: React.FC<{ c: Contenu; rush?: string }> = ({ c, rush }) => (
  <AbsoluteFill style={{ backgroundColor: c.couleurs.fond }}>
    {rush ? (
      <>
        <OffthreadVideo src={staticFile(rush)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.6))" }} />
      </>
    ) : null}
  </AbsoluteFill>
);

const Intro: React.FC<{ c: Contenu }> = ({ c }) => {
  const { width, height } = useVideoConfig();
  const base = Math.min(width, height);
  const sortie = useSortie();
  const sous = useEntree(14);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: base * 0.04, opacity: sortie }}>
      <Logo fichier={c.logo} taille={base * 0.22} />
      <TexteAnime texte={c.intro.titre} c={c} taille={base * 0.11} />
      {c.intro.sousTitre ? (
        <div style={{ color: c.couleurs.texte, opacity: sous * 0.75, fontSize: base * 0.045, transform: `translateY(${(1 - sous) * 20}px)` }}>
          {c.intro.sousTitre}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const SceneTexte: React.FC<{ c: Contenu; scene: Scene }> = ({ c, scene }) => {
  const { width, height } = useVideoConfig();
  const base = Math.min(width, height);
  const sortie = useSortie();
  const barre = useEntree(6);
  return (
    <AbsoluteFill style={{ opacity: sortie }}>
      <Fond c={c} rush={scene.rush} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: base * 0.05 }}>
        <TexteAnime texte={scene.texte} motCle={scene.motCle} c={c} taille={base * 0.095} />
        <div style={{ width: base * 0.18 * barre, height: base * 0.012, borderRadius: 99, background: c.couleurs.accent }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Fin: React.FC<{ c: Contenu }> = ({ c }) => {
  const { width, height } = useVideoConfig();
  const base = Math.min(width, height);
  const bouton = useEntree(12);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: base * 0.05 }}>
      <Logo fichier={c.logo} taille={base * 0.16} />
      <TexteAnime texte={c.fin.texte} c={c} taille={base * 0.09} />
      {c.fin.bouton ? (
        <div
          style={{
            background: c.couleurs.accent,
            color: c.couleurs.texte,
            fontSize: base * 0.05,
            fontWeight: 700,
            padding: `${base * 0.025}px ${base * 0.06}px`,
            borderRadius: 999,
            transform: `scale(${bouton})`,
          }}
        >
          {c.fin.bouton}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Video: React.FC<Contenu> = (c) => {
  const { fps } = useVideoConfig();
  const d = Math.round(c.dureeParScene * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: c.couleurs.fond, fontFamily: c.police }}>
      <Sequence durationInFrames={d}>
        <Intro c={c} />
      </Sequence>
      {c.scenes.map((scene, i) => (
        <Sequence key={i} from={d * (i + 1)} durationInFrames={d}>
          <SceneTexte c={c} scene={scene} />
        </Sequence>
      ))}
      <Sequence from={d * (c.scenes.length + 1)} durationInFrames={d}>
        <Fin c={c} />
      </Sequence>
    </AbsoluteFill>
  );
};
