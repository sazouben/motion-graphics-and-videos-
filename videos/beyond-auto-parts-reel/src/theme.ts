import { Easing, interpolate, spring } from "remotion";
// Polices embarquées localement (aucun accès réseau nécessaire au rendu).
import "@fontsource/anton/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";

export const FONT_DISPLAY = "Anton";
export const FONT_SANS = "Poppins";

// Direction artistique : papier clair, encre marine, jaune électrique, rouge alerte.
export const C = {
  paper: "#F4F0E6",
  paperDark: "#E9E3D3",
  ink: "#0F1B2D",
  inkSoft: "#2A3A52",
  yellow: "#FFC21A",
  orange: "#FF7A1A",
  red: "#E8322B",
  green: "#25D366",
  greenDark: "#128C4B",
  white: "#FFFFFF",
  steel: "#9AA6B8",
  steelDark: "#5E6B80",
  copper: "#C8743A",
  koppel: "#D7261E",
};

export const FPS = 30;

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

/** Interpolation clampée avec easing "expo out". */
export const ease = (f: number, input: [number, number], output: [number, number], inOut = false) =>
  interpolate(f, input, output, {
    easing: inOut ? EASE_IN_OUT : EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Pop élastique 0 → 1 démarrant à `start`. */
export const pop = (f: number, start: number, damping = 11, stiffness = 140) =>
  spring({ frame: f - start, fps: FPS, config: { damping, stiffness, mass: 0.8 } });

/** Petite oscillation continue pour garder du mouvement à l'écran. */
export const float = (f: number, amp = 8, speed = 0.06, phase = 0) => Math.sin(f * speed + phase) * amp;
