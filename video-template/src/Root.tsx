import { Composition } from "remotion";
import exemple from "../contenus/mandrin-13mm.json";
import { FPS, Video, dureeTotale, type Contenu } from "./Video";

// Format vertical 1080×1920 (Reels, TikTok, Shorts), comme les vidéos de référence.
// Le contenu par défaut sert au studio ; au rendu, on passe le bon fichier avec --props.
export const RemotionRoot: React.FC = () => (
  <Composition
    id="Video"
    component={Video}
    fps={FPS}
    width={1080}
    height={1920}
    durationInFrames={dureeTotale(exemple as Contenu)}
    defaultProps={exemple as Contenu}
    calculateMetadata={({ props }) => ({ durationInFrames: dureeTotale(props) })}
  />
);
