import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT_DISPLAY, FONT_SANS, ease, pop } from "../theme";

/* ---------- Fond : papier + grille + rayons qui tournent lentement ---------- */
export const Backdrop: React.FC<{ bg?: string; ray?: string; grid?: string; rays?: boolean }> = ({
  bg = C.paper,
  ray = "rgba(15,27,45,0.045)",
  grid = "rgba(15,27,45,0.06)",
  rays = true,
}) => {
  const f = useCurrentFrame();
  const n = 24;
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      {rays && (
        <svg
          width={2600}
          height={2600}
          viewBox="-1300 -1300 2600 2600"
          style={{ position: "absolute", left: 540 - 1300, top: 960 - 1300, transform: `rotate(${f * 0.12}deg)` }}
        >
          {Array.from({ length: n }, (_, i) => {
            const a0 = (i / n) * Math.PI * 2;
            const a1 = a0 + Math.PI / n;
            return (
              <path
                key={i}
                d={`M0,0 L${Math.cos(a0) * 1300},${Math.sin(a0) * 1300} L${Math.cos(a1) * 1300},${Math.sin(a1) * 1300} Z`}
                fill={ray}
              />
            );
          })}
        </svg>
      )}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${grid} 3px, transparent 3.5px)`,
          backgroundSize: "54px 54px",
          backgroundPosition: `${(f * 0.6) % 54}px ${(f * 0.6) % 54}px`,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------- Titre cinétique : chaque mot monte depuis un masque ---------- */
export const Kinetic: React.FC<{
  text: string;
  start: number;
  size?: number;
  color?: string;
  stagger?: number;
  font?: "display" | "sans";
  highlight?: string[];
  highlightColor?: string;
  align?: "center" | "left";
  lineHeight?: number;
}> = ({
  text,
  start,
  size = 120,
  color = C.ink,
  stagger = 3,
  font = "display",
  highlight = [],
  highlightColor = C.red,
  align = "center",
  lineHeight = 1.02,
}) => {
  const f = useCurrentFrame();
  const lines = text.split("\n");
  let idx = 0;
  return (
    <div
      style={{
        fontFamily: font === "display" ? FONT_DISPLAY : FONT_SANS,
        fontWeight: font === "display" ? 400 : 800,
        fontSize: size,
        lineHeight,
        color,
        textAlign: align,
        textTransform: font === "display" ? "uppercase" : "none",
        letterSpacing: font === "display" ? 1 : -1,
      }}
    >
      {lines.map((line, li) => (
        <div key={li} style={{ display: "flex", justifyContent: align === "center" ? "center" : "flex-start", flexWrap: "wrap", gap: size * 0.22 }}>
          {line.split(" ").map((w, wi) => {
            const i = idx++;
            const p = ease(f, [start + i * stagger, start + i * stagger + 14], [0, 1]);
            const hl = highlight.includes(w.replace(/[?!.,]/g, ""));
            return (
              <span key={wi} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.06 }}>
                <span
                  style={{
                    display: "inline-block",
                    transform: `translateY(${(1 - p) * 110}%) rotate(${(1 - p) * 6}deg)`,
                    color: hl ? highlightColor : color,
                  }}
                >
                  {w}
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/* ---------- Étiquette "sticker" du nom de pièce ---------- */
export const Sticker: React.FC<{
  text: string;
  start: number;
  bg?: string;
  color?: string;
  size?: number;
  rotate?: number;
}> = ({ text, start, bg = C.yellow, color = C.ink, size = 92, rotate = -4 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 9, 170);
  const shine = interpolate(f - start, [8, 30], [-40, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        display: "inline-block",
        transform: `scale(${s}) rotate(${rotate + (1 - s) * -12}deg)`,
        background: bg,
        color,
        fontFamily: FONT_DISPLAY,
        fontSize: size,
        padding: `${size * 0.12}px ${size * 0.38}px ${size * 0.08}px`,
        border: `8px solid ${C.ink}`,
        borderRadius: 22,
        boxShadow: `12px 12px 0 ${C.ink}`,
        textTransform: "uppercase",
        letterSpacing: 2,
        position: "relative",
        overflow: "hidden",
        whiteSpace: "nowrap",
      }}
    >
      {text}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${shine}%`,
          width: "18%",
          background: "rgba(255,255,255,0.55)",
          transform: "skewX(-20deg)",
        }}
      />
    </div>
  );
};

/* ---------- Pastille explicative (pill) ---------- */
export const Pill: React.FC<{ text: string; start: number; bg?: string; color?: string; size?: number; icon?: React.ReactNode }> = ({
  text,
  start,
  bg = C.ink,
  color = C.white,
  size = 44,
  icon,
}) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 12, 160);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 16,
        transform: `scale(${s})`,
        opacity: Math.min(1, s * 2),
        background: bg,
        color,
        fontFamily: FONT_SANS,
        fontWeight: 700,
        fontSize: size,
        padding: `${size * 0.36}px ${size * 0.7}px`,
        borderRadius: 999,
        whiteSpace: "nowrap",
      }}
    >
      {icon}
      {text}
    </div>
  );
};

/* ---------- Lignes de vitesse ---------- */
export const SpeedLines: React.FC<{ speed?: number; color?: string; opacity?: number; count?: number }> = ({
  speed = 40,
  color = C.ink,
  opacity = 0.18,
  count = 14,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity }}>
      {Array.from({ length: count }, (_, i) => {
        const y = ((i * 397) % 1920) + 0;
        const len = 160 + ((i * 131) % 260);
        const x = 1300 - ((f * speed + i * 523) % 2200);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: len, height: 10, borderRadius: 10, background: color }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- Route qui défile ---------- */
export const Road: React.FC<{ y: number; speed: number; offset?: number }> = ({ y, speed, offset = 0 }) => {
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 220 }}>
      <div style={{ position: "absolute", inset: 0, background: C.ink }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 14, background: C.inkSoft }} />
      {Array.from({ length: 8 }, (_, i) => {
        const x = ((i * 220 - offset * speed) % 1760 + 1760) % 1760 - 220;
        return <div key={i} style={{ position: "absolute", left: x, top: 100, width: 130, height: 18, borderRadius: 9, background: C.yellow }} />;
      })}
    </div>
  );
};

/* ---------- Éclat graphique (burst) ---------- */
export const Burst: React.FC<{ start: number; size?: number; color?: string; count?: number }> = ({
  start,
  size = 300,
  color = C.yellow,
  count = 10,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, [start, start + 16], [0, 1]);
  const fade = ease(f, [start + 8, start + 22], [1, 0]);
  if (f < start || fade <= 0) return null;
  return (
    <svg width={size * 2} height={size * 2} viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`} style={{ position: "absolute", left: -size, top: -size, opacity: fade }}>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        const r0 = size * 0.4 * p + size * 0.25;
        const r1 = size * 0.95 * p + size * 0.1;
        return (
          <line
            key={i}
            x1={Math.cos(a) * r0}
            y1={Math.sin(a) * r0}
            x2={Math.cos(a) * r1}
            y2={Math.sin(a) * r1}
            stroke={color}
            strokeWidth={14}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

/* ---------- Transition : bandes diagonales qui balaient l'écran ----------
   L'écran est entièrement couvert entre at+10 et at+17 : faire la coupe à at+13. */
export const Wipe: React.FC<{ at: number; colors?: string[] }> = ({ at, colors = [C.yellow, C.ink] }) => {
  const f = useCurrentFrame();
  if (f < at - 1 || f > at + 30) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden", zIndex: 50 }}>
      {colors.map((col, i) => {
        const t0 = at + i * 3;
        const inP = ease(f, [t0, t0 + 10], [0, 1], true);
        const outP = ease(f, [t0 + 14, t0 + 24], [0, 1], true);
        const x = -2400 + inP * (2400 - 660) + outP * (1700 + 660);
        return (
          <div
            key={i}
            style={{ position: "absolute", top: -600, left: x, width: 2400, height: 3200, background: col, transform: "rotate(18deg)" }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- Sous-titres du voice-over ---------- */
export const Caption: React.FC<{ text: string; from: number; to: number }> = ({ text, from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const p = ease(f, [from, from + 8], [0, 1]);
  const o = ease(f, [to - 6, to], [1, 0]);
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        bottom: 200,
        display: "flex",
        justifyContent: "center",
        opacity: Math.min(p, o),
        transform: `translateY(${(1 - p) * 20}px)`,
        zIndex: 40,
      }}
    >
      <div
        style={{
          background: "rgba(15,27,45,0.88)",
          color: C.white,
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize: 40,
          lineHeight: 1.3,
          padding: "16px 28px",
          borderRadius: 20,
          textAlign: "center",
        }}
      >
        {text}
      </div>
    </div>
  );
};
