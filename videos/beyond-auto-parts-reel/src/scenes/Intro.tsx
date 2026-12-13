import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT_AR, FONT_DISPLAY, ease, float, pop } from "../theme";
import { BigBattery, Car, Dashboard, EngineIcon, Starter, Alternator, IgnitionCoil } from "../components/art";
import { Backdrop, Burst, Kinetic, SpeedLines } from "../components/ui";

/* Scène 1 (0–215) : voyants du tableau de bord puis les 3 symptômes. */
export const SceneHook: React.FC = () => {
  const f = useCurrentFrame();

  // Tableau de bord : entrée, voyants qui s'allument en clignotant, sortie vers le haut
  const dashIn = pop(f, 4, 13, 120);
  const dashOut = ease(f, [92, 110], [0, 1], true);
  const blink = (on: number) => (f < on ? 0 : f < on + 10 ? (Math.floor((f - on) / 2) % 2 ? 1 : 0.2) : 0.75 + 0.25 * Math.sin(f * 0.5));
  const rpm = 0.12 + 0.05 * Math.sin(f * 0.9) + (f > 40 && f < 70 ? 0.1 * Math.sin(f * 2.1) : 0);
  const shake = f > 24 && f < 90 ? Math.sin(f * 3.3) * 4 : 0;

  return (
    <AbsoluteFill>
      <Backdrop />
      {/* Partie A : tableau de bord */}
      <AbsoluteFill style={{ opacity: 1 - dashOut, transform: `translateY(${-dashOut * 300}px)` }}>
        <div style={{ position: "absolute", top: 240, width: "100%" }}>
          <Kinetic text={"مشكل\nكهربائي؟"} start={6} size={170} highlight={["كهربائي"]} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 740,
            transform: `scale(${dashIn}) translate(${shake}px, ${float(f, 6)}px)`,
            transformOrigin: "50% 60%",
          }}
        >
          <Dashboard width={1000} rpm={rpm} speed={0} lights={[blink(22), blink(34), blink(46)]} />
        </div>
        {[22, 34, 46].map((t, i) => (
          <div key={t} style={{ position: "absolute", left: 540, top: 950 + i * 117 }}>
            <Burst start={t} size={170} color={[C.red, C.orange, C.yellow][i]} />
          </div>
        ))}
      </AbsoluteFill>

      {/* Partie B : trois symptômes */}
      {f >= 96 && <Symptoms f={f - 96} />}
    </AbsoluteFill>
  );
};

const SymptomCard: React.FC<{ f: number; start: number; title: string; idx: number; children: React.ReactNode; accent: string }> = ({
  f,
  start,
  title,
  idx,
  children,
  accent,
}) => {
  const s = pop(f, start, 12, 150);
  const x = interpolate(s, [0, 1], [idx % 2 ? 900 : -900, 0]);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 440 + idx * 360,
        height: 320,
        transform: `translateX(${x}px) rotate(${(idx % 2 ? 1.5 : -1.5) + float(f, 0.6, 0.08, idx)}deg)`,
        background: C.white,
        borderRadius: 40,
        boxShadow: `0 24px 60px rgba(0,0,0,0.35), 0 0 0 6px rgba(255,255,255,0.18)`,
        display: "flex",
        flexDirection: "row-reverse",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <div style={{ width: 380, height: "100%", background: accent, display: "flex", alignItems: "center", justifyContent: "center", borderLeft: `6px solid ${C.ink}` }}>
        {children}
      </div>
      <div style={{ flex: 1, padding: "0 40px", fontFamily: FONT_AR, fontWeight: 900, fontSize: 82, lineHeight: 1.15, color: C.ink, direction: "rtl", textAlign: "right", whiteSpace: "pre-line" }}>
        {title}
      </div>
    </div>
  );
};

const Symptoms: React.FC<{ f: number }> = ({ f }) => {
  const level = ease(f, [44, 100], [0.9, 0.08]);
  const enginePulse = 0.6 + 0.4 * Math.abs(Math.sin(f * 0.25));
  const sputter = f > 10 && f < 60 ? Math.sin(f * 4) * 6 : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 230, width: "100%" }}>
        <Kinetic text={"واش بيها؟"} start={0} size={140} />
      </div>
      <SymptomCard f={f} start={6} idx={0} title={"ما تشعلش\nمليح"} accent={C.yellow}>
        <div style={{ transform: `translate(${sputter}px, ${Math.abs(sputter) * -0.6}px)` }}>
          <Car width={330} smoke={f > 14 ? 0.5 + 0.5 * Math.sin(f * 0.3) : 0} lightsOn={false} />
        </div>
      </SymptomCard>
      <SymptomCard f={f} start={36} idx={1} title={"الباتري\nتلاشي"} accent={C.paperDark}>
        <BigBattery level={level} width={290} />
      </SymptomCard>
      <SymptomCard f={f} start={70} idx={2} title={"الموتور\nضعيف"} accent={C.ink}>
        <div style={{ transform: `scale(${0.9 + enginePulse * 0.15})`, filter: `drop-shadow(0 0 ${20 * enginePulse}px ${C.orange})` }}>
          <EngineIcon size={210} color={C.orange} />
        </div>
      </SymptomCard>
    </AbsoluteFill>
  );
};

/* Scène 2 (215–330) : "3 pièces électromécaniques". */
export const SceneThree: React.FC = () => {
  const f = useCurrentFrame();
  const big = pop(f, 2, 8, 160);
  const parts = [
    { el: <Starter width={250} gearRot={f * 4} />, d: 40 },
    { el: <Alternator width={210} rot={f * 5} />, d: 50 },
    { el: <IgnitionCoil width={95} spark={0} />, d: 60 },
  ];
  return (
    <AbsoluteFill>
      <Backdrop variant="blue" />
      <SpeedLines color={C.white} opacity={0.08} speed={50} />
      <div style={{ position: "absolute", left: 540, top: 520 }}>
        <Burst start={4} size={360} color={C.yellow} count={14} />
      </div>
      <div
        style={{
          position: "absolute",
          width: "100%",
          top: 250,
          textAlign: "center",
          fontFamily: FONT_DISPLAY,
          fontSize: 520,
          lineHeight: 1,
          color: C.yellow,
          transform: `scale(${big}) rotate(${(1 - big) * -20}deg)`,
          textShadow: `14px 14px 0 ${C.blueDeep}`,
        }}
      >
        3
      </div>
      <div style={{ position: "absolute", top: 830, width: "100%" }}>
        <Kinetic text={"قطع\nهوما السبب؟"} start={12} size={130} highlight={["قطع"]} />
      </div>
      <div style={{ position: "absolute", top: 1180, width: "100%", display: "flex", justifyContent: "center", gap: 36 }}>
        {parts.map((p, i) => {
          const s = pop(f, p.d, 10, 160);
          return (
            <div
              key={i}
              style={{
                width: 290,
                height: 290,
                borderRadius: "50%",
                background: C.paper,
                border: `6px solid ${C.yellow}`, boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${s}) translateY(${float(f, 10, 0.1, i * 2)}px)`,
                overflow: "hidden",
                position: "relative",
              }}
            >
              {p.el}
              <div
                style={{
                  position: "absolute",
                  right: 18,
                  top: 10,
                  width: 70,
                  height: 70,
                  borderRadius: "50%",
                  background: C.yellow,
                  color: C.ink,
                  fontFamily: FONT_AR,
                  fontWeight: 800,
                  fontSize: 46,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ؟
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

