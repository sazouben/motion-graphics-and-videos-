import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile } from "remotion";
import { C, FPS } from "./theme";
import { SceneHook, SceneThree } from "./scenes/Intro";
import { SceneAlternator, SceneCoil, SceneStarter } from "./scenes/Parts";
import { SceneCta, SceneKoppel } from "./scenes/Outro";
import { Caption, Wipe } from "./components/ui";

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

const WIPE_COLORS: string[][] = [
  [C.yellow, C.blue],
  [C.blue, C.yellow],
  [C.yellow, C.navy],
  [C.blue, C.yellow],
  [C.yellow, C.koppel],
  [C.blue, C.yellow],
];

export const BeyondReel: React.FC<Props> = ({ captions, voiceover, music, whatsapp }) => (
  <AbsoluteFill style={{ background: C.deep }}>
    {SCENES.map((s) => (
      <Sequence key={s.id} from={s.from} durationInFrames={s.dur}>
        {scene(s.id, whatsapp)}
      </Sequence>
    ))}
    {SCENES.slice(1).map((s, i) => (
      // couverture totale à at+13 → coupe exactement sur le début de la scène
      <Wipe key={s.id} at={s.from - 13} colors={WIPE_COLORS[i]} />
    ))}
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
    defaultProps={{ captions: false, voiceover: "", music: "", whatsapp: "0X XX XX XX XX" }}
  />
);
