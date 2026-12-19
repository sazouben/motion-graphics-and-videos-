import { Composition } from "remotion";
import contenu from "../contenu.json";
import { Video, dureeTotale, type Contenu } from "./Video";

const FPS = 30;
const props = contenu as Contenu;
const duree = dureeTotale(props, FPS);

const formats = [
  { id: "Video", width: 1080, height: 1920 }, // vertical : Reels, TikTok, Shorts
  { id: "VideoCarre", width: 1080, height: 1080 }, // carré : feed Instagram, LinkedIn
  { id: "VideoPaysage", width: 1920, height: 1080 }, // paysage : YouTube, site web
];

export const RemotionRoot: React.FC = () => (
  <>
    {formats.map((f) => (
      <Composition
        key={f.id}
        id={f.id}
        component={Video}
        durationInFrames={duree}
        fps={FPS}
        width={f.width}
        height={f.height}
        defaultProps={props}
      />
    ))}
  </>
);
