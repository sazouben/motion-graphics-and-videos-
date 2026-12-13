import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile } from "remotion";
import { C, FPS } from "./theme";
import { SceneHook, SceneThree } from "./scenes/Intro";
import { SceneAlternator, SceneCoil, SceneStarter } from "./scenes/Parts";
import { SceneCta, SceneKoppel } from "./scenes/Outro";
import { Caption } from "./components/ui";
import { MATCH_DUR, MatchIn, MatchOut, Shape } from "./components/match";

/* Découpage (images à 30 i/s). Ajuster ces valeurs une fois le voice-over enregistré. */
const SCENES = [
  { id: "hook", from: 0, dur: 215 },
  { id: "three", from: 215, dur: 115 },
  { id: "starter", from: 330, dur: 230 },
  { id: "alternator", from: 560, dur: 230 },
  { id: "coil", from: 790, dur: 180 },
  { id: "koppel", from: 970, dur: 230 },
  { id: "cta", from: 1200, dur: 210 },
] as const;
export const TOTAL = 1410;

/* Sous-titres du VO (darija), calés sur une lecture estimée. */
const CAPTIONS: [number, number, string][] = [
  [4, 96, "Tonobiltek rahi t'indiquilek problème électrique f tableau de bord ?"],
  [98, 212, "Matech3alsh mli7, la batterie bdat tlachi, w lmoteur défaillant ?"],
  [218, 328, "Kayen 3 pièces électromécaniques ye9drou ykounou houma lmouchkil."],
  [334, 428, "Ki tdir l'contact w la voiture mat7absh tnod ?"],
  [430, 557, "Possible le problème ykoun f démarreur, li houwa ykheli lmoteur ydour bech yech3al."],
  [564, 658, "La batterie dyalek tefregh bchwiya w yekhrejlek f tableau le logo ta3 batterie ?"],
  [660, 787, "Possible ykoun le problème f l'alternateur."],
  [794, 870, "Tkoun temchi w f wa9t ma, tonobil ter9odlek ?"],
  [872, 967, "Le problème ykoun f la bobine d'allumage."],
  [974, 1196, "Had les pièces ga3 tel9ahom men KOPPEL, la marque li disponible exclusivement 3and Beyond Auto Parts, b qualité 3aliya w prix accessible."],
  [1204, 1330, "Eb3atelna la marque ta3 tonobil w le modèle f WhatsApp, w khalli lba9i 3lina !"],
];

type Props = { captions: boolean; voiceover: string; music: string; whatsapp: string };

const scene = (id: string, whatsapp: string) => {
  switch (id) {
    case "hook":
      return <SceneHook />;
    case "three":
      return <SceneThree />;
    case "starter":
      return <SceneStarter />;
    case "alternator":
      return <SceneAlternator />;
    case "coil":
      return <SceneCoil />;
    case "koppel":
      return <SceneKoppel />;
    default:
      return <SceneCta whatsapp={whatsapp} />;
  }
};

/* Forme de raccord de chaque transition : l'élément clé de la scène précédente,
   depuis lequel la scène suivante s'ouvre (clé = id de la scène entrante). */
const DISC: Shape = { x: 110, y: 370, w: 860, h: 860, r: 430, fill: "radial-gradient(circle at 40% 30%, #FFFFFF, #DCE8F3 60%)" };
const MATCH: Record<string, Shape> = {
  three: { x: 630, y: 1160, w: 380, h: 320, r: 40, fill: C.ink }, // panneau du voyant moteur
  starter: { x: 69, y: 1180, w: 290, h: 290, r: 145, fill: C.paper }, // cercle du démarreur
  alternator: DISC, // disque de la pièce 01
  coil: DISC, // disque de la pièce 02
  koppel: DISC, // disque de la pièce 03
  cta: { x: 410, y: 920, w: 230, h: 300, r: 0, fill: "#F7F8FA" }, // face de la boîte KOPPEL centrale
};

export const BeyondReel: React.FC<Props> = ({ captions, voiceover, music, whatsapp }) => (
  <AbsoluteFill style={{ background: C.deep }}>
    {SCENES.map((s, i) => {
      const next = SCENES[i + 1];
      const content = <MatchOut at={s.dur} shape={next ? MATCH[next.id] : undefined}>{scene(s.id, whatsapp)}</MatchOut>;
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={next ? s.dur + MATCH_DUR : s.dur}>
          {i === 0 ? content : <MatchIn shape={MATCH[s.id]}>{content}</MatchIn>}
        </Sequence>
      );
    })}
    {captions && CAPTIONS.map(([a, b, t]) => <Caption key={a} from={a} to={b} text={t} />)}
    {voiceover && <Audio src={staticFile(voiceover)} />}
    {music && <Audio src={staticFile(music)} volume={0.18} />}
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
  <Composition
    id="BeyondReel"
    component={BeyondReel}
    durationInFrames={TOTAL}
    fps={FPS}
    width={1080}
    height={1920}
    defaultProps={{ captions: false, voiceover: "", music: "", whatsapp: "0540 84 54 27" }}
  />
);
