import { Easing, interpolate, spring } from "remotion";
// Polices embarquées localement (aucun accès réseau nécessaire au rendu).
import "@fontsource/anton/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import "@fontsource/cairo/900.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/marcellus/400.css";

export const FONT_DISPLAY = "Anton";
export const FONT_SANS = "Poppins";
export const FONT_AR = "Cairo";
export const FONT_LOGO = "Montserrat";
export const FONT_KOPPEL = "Marcellus";

// Palette tirée des logos Beyond Auto Parts (bleu + jaune) et KOPPEL (marine + blanc).
export const C = {
  paper: "#EEF3F8",
  paperDark: "#DCE5EF",
  ink: "#0A1433",
  inkSoft: "#1E2F5E",
  deep: "#060E2B",
  navy: "#0C1C4F",
  blue: "#1F8FC9",
  blueLight: "#4FB8EA",
  blueDeep: "#0B4A73",
  yellow: "#F6D81F",
  yellowDeep: "#E0B800",
  orange: "#FF9A1F",
  red: "#E8322B",
  green: "#25D366",
  greenDark: "#128C4B",
  white: "#FFFFFF",
  steel: "#A9B4C4",
  steelDark: "#5E6B80",
  copper: "#C8743A",
  koppel: "#1D2D78",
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
