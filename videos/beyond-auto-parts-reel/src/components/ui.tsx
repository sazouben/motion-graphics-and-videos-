import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT_AR, FONT_SANS, ease, pop } from "../theme";

/* ---------- Fond : dégradé + halos qui dérivent + vagues et rubans lumineux ---------- */
type Variant = "deep" | "blue" | "koppel";
const VARIANTS: Record<Variant, { base: [string, string]; blobs: string[]; waves: string[]; ribbons: string[] }> = {
  deep: {
    base: ["#0B2058", "#040A22"],
    blobs: ["rgba(31,143,201,0.55)", "rgba(29,45,120,0.7)", "rgba(246,216,31,0.16)"],
    waves: ["#123A86", "#0E2A6B", "#1F8FC9"],
    ribbons: ["#4FB8EA", "#F6D81F"],
  },
  blue: {
    base: ["#1170A8", "#071C4A"],
    blobs: ["rgba(79,184,234,0.55)", "rgba(12,28,79,0.6)", "rgba(246,216,31,0.22)"],
    waves: ["#1F8FC9", "#0B4A73", "#4FB8EA"],
    ribbons: ["#F6D81F", "#FFFFFF"],
  },
  koppel: {
    base: ["#22348A", "#070F33"],
    blobs: ["rgba(64,96,210,0.55)", "rgba(7,15,51,0.7)", "rgba(246,216,31,0.18)"],
    waves: ["#2A3F9E", "#16246A", "#3D5BC4"],
    ribbons: ["#F6D81F", "#9FB6FF"],
  },
};

const wavePath = (f: number, y: number, amp: number, freq: number, phase: number, speed: number, toTop = false) => {
  const pts: string[] = [];
  for (let x = -60; x <= 1140; x += 30) {
    const yy =
      y +
      amp * Math.sin(x * freq + phase + f * speed) +
      amp * 0.45 * Math.sin(x * freq * 2.1 + phase * 1.7 - f * speed * 1.4);
    pts.push(`${x},${yy.toFixed(1)}`);
  }
  const edge = toTop ? -40 : 1960;
  return `M-60,${edge} L${pts.join(" L")} L1140,${edge} Z`;
};

const ribbonPath = (f: number, y: number, amp: number, phase: number, speed: number) => {
  const pts: string[] = [];
  for (let x = -80; x <= 1160; x += 24) {
    const yy = y + amp * Math.sin(x * 0.0042 + phase + f * speed) + amp * 0.35 * Math.sin(x * 0.011 - f * speed * 1.6 + phase);
    pts.push(`${x},${yy.toFixed(1)}`);
  }
  return `M${pts.join(" L")}`;
};

export const Backdrop: React.FC<{ variant?: Variant; calm?: boolean }> = ({ variant = "deep", calm = false }) => {
  const f = useCurrentFrame();
  const v = VARIANTS[variant];
  const k = calm ? 0.5 : 1;
  const blob = (i: number, x: number, y: number, r: number) => {
    const bx = x + Math.sin(f * 0.012 * k + i * 2) * 160;
    const by = y + Math.cos(f * 0.01 * k + i * 1.3) * 200;
    return `radial-gradient(circle ${r}px at ${bx}px ${by}px, ${v.blobs[i]}, transparent 70%)`;
  };
  const id = `g-${variant}`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(170deg, ${v.base[0]}, ${v.base[1]})` }}>
      <AbsoluteFill style={{ background: [blob(0, 900, 350, 900), blob(1, 150, 1300, 1000), blob(2, 820, 1650, 650)].join(",") }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          {v.waves.map((c, i) => (
            <linearGradient key={i} id={`${id}-w${i}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={c} stopOpacity={0.85} />
              <stop offset="1" stopColor={c} stopOpacity={0.05} />
            </linearGradient>
          ))}
          {v.ribbons.map((c, i) => (
            <linearGradient key={i} id={`${id}-r${i}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={c} stopOpacity={0} />
              <stop offset="0.45" stopColor={c} stopOpacity={1} />
              <stop offset="1" stopColor={c} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        {/* vagues du haut */}
        <path d={wavePath(f * k, 260, 70, 0.004, 0.5, 0.03, true)} fill={`url(#${id}-w1)`} opacity={0.55} />
        <path d={wavePath(f * k, 170, 50, 0.006, 2.2, -0.025, true)} fill={`url(#${id}-w0)`} opacity={0.35} />
        {/* vagues du bas, superposées */}
        <path d={wavePath(f * k, 1500, 90, 0.0035, 1.0, 0.028)} fill={`url(#${id}-w0)`} opacity={0.45} />
        <path d={wavePath(f * k, 1620, 70, 0.005, 3.1, -0.032)} fill={`url(#${id}-w1)`} opacity={0.6} />
        <path d={wavePath(f * k, 1760, 55, 0.006, 4.4, 0.036)} fill={`url(#${id}-w2)`} opacity={0.35} />
        {/* rubans lumineux : trait large et doux + trait fin et vif */}
        {[
          { y: 1440, amp: 120, ph: 0.3, sp: 0.02, c: 0 },
          { y: 420, amp: 90, ph: 2.4, sp: -0.018, c: 1 },
          { y: 1580, amp: 80, ph: 4.0, sp: 0.026, c: 1 },
        ].map((r, i) => {
          const d = ribbonPath(f * k, r.y, r.amp, r.ph, r.sp);
          return (
            <g key={i}>
              <path d={d} stroke={`url(#${id}-r${r.c})`} strokeWidth={26} fill="none" opacity={0.14} strokeLinecap="round" />
              <path d={d} stroke={`url(#${id}-r${r.c})`} strokeWidth={10} fill="none" opacity={0.22} strokeLinecap="round" />
              <path d={d} stroke={`url(#${id}-r${r.c})`} strokeWidth={3} fill="none" opacity={0.9} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(2,6,22,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ---------- Titre cinétique (arabe, de droite à gauche) : chaque mot monte depuis un masque ---------- */
export const Kinetic: React.FC<{
  text: string;
  start: number;
  size?: number;
  color?: string;
  stagger?: number;
  highlight?: string[];
  highlightColor?: string;
  lineHeight?: number;
}> = ({ text, start, size = 130, color = C.white, stagger = 4, highlight = [], highlightColor = C.yellow, lineHeight = 1.25 }) => {
  const f = useCurrentFrame();
  const lines = text.split("\n");
  let idx = 0;
  return (
    <div style={{ fontFamily: FONT_AR, fontWeight: 900, fontSize: size, lineHeight, color, textAlign: "center", direction: "rtl" }}>
      {lines.map((line, li) => (
        <div key={li} style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: size * 0.25 }}>
          {line.split(" ").map((w, wi) => {
            const i = idx++;
            const p = ease(f, [start + i * stagger, start + i * stagger + 14], [0, 1]);
            const hl = highlight.includes(w.replace(/[?!.,؟]/g, ""));
            return (
              <span key={wi} style={{ display: "inline-block", overflow: "hidden", padding: `0 ${size * 0.04}px` }}>
                <span
                  style={{
                    display: "inline-block",
                    transform: `translateY(${(1 - p) * 110}%)`,
                    color: hl ? highlightColor : color,
                    textShadow: "0 8px 30px rgba(0,0,0,0.35)",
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
        fontFamily: FONT_AR,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.35,
        direction: "rtl",
        padding: `${size * 0.04}px ${size * 0.45}px ${size * 0.1}px`,
        borderRadius: 26,
        boxShadow: `0 0 0 6px rgba(255,255,255,0.9), 14px 16px 0 6px ${C.blue}`,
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
  bg = "rgba(255,255,255,0.12)",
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
        fontFamily: FONT_AR,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.3,
        direction: "rtl",
        padding: `${size * 0.22}px ${size * 0.7}px ${size * 0.3}px`,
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
