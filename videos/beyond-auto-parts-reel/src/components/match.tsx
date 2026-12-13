import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, ease } from "../theme";

/* Transitions "match cut" : la scène suivante s'ouvre depuis la forme clé de la scène précédente
   (carte, cercle, disque, boîte), qui s'agrandit et se transforme jusqu'au plein écran. */

export type Shape = { x: number; y: number; w: number; h: number; r: number; fill?: string };
export const MATCH_DUR = 18;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Enveloppe la scène entrante : révélée à l'intérieur de la forme qui grandit. */
export const MatchIn: React.FC<{ shape: Shape; children: React.ReactNode }> = ({ shape, children }) => {
  const f = useCurrentFrame();
  if (f >= MATCH_DUR) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = ease(f, [0, MATCH_DUR], [0, 1], true);
  const top = lerp(shape.y, 0, p);
  const left = lerp(shape.x, 0, p);
  const right = lerp(1080 - (shape.x + shape.w), 0, p);
  const bottom = lerp(1920 - (shape.y + shape.h), 0, p);
  const r = lerp(shape.r, 0, Math.min(1, p * 1.15));
  const cx = shape.x + shape.w / 2;
  const cy = shape.y + shape.h / 2;
  const scale = interpolate(p, [0, 1], [0.82, 1]);
  const ringO = interpolate(p, [0, 0.15, 0.8, 1], [0, 1, 0.6, 0]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round ${r}px)` }}>
        <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `${cx}px ${cy}px` }}>{children}</AbsoluteFill>
        {/* la forme garde d'abord la couleur de l'élément d'origine, puis se dissout dans la nouvelle scène */}
        {shape.fill && <AbsoluteFill style={{ background: shape.fill, opacity: interpolate(p, [0, 0.5], [1, 0], { extrapolateRight: "clamp" }) }} />}
      </AbsoluteFill>
      {/* liseré lumineux qui suit le bord de la forme */}
      <div
        style={{
          position: "absolute",
          left: left - 4,
          top: top - 4,
          width: 1080 - left - right + 8,
          height: 1920 - top - bottom + 8,
          borderRadius: r + 4,
          border: `6px solid ${C.yellow}`,
          boxShadow: `0 0 40px ${C.yellow}`,
          opacity: ringO,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/** Enveloppe la scène sortante : poussée vers la forme (zoom) pendant que la suivante s'ouvre. */
export const MatchOut: React.FC<{ at: number; shape?: Shape; children: React.ReactNode }> = ({ at, shape, children }) => {
  const f = useCurrentFrame();
  if (!shape || f < at) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = ease(f, [at, at + MATCH_DUR], [0, 1], true);
  const cx = shape.x + shape.w / 2;
  const cy = shape.y + shape.h / 2;
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + p * 0.3})`, transformOrigin: `${cx}px ${cy}px`, opacity: 1 - p * 0.4 }}>
      {children}
    </AbsoluteFill>
  );
};
