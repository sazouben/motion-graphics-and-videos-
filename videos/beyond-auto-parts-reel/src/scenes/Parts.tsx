import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT_AR, FONT_DISPLAY, FONT_SANS, ease, float, pop } from "../theme";
import { Alternator, BatteryIcon, BigBattery, BoltIcon, Car, IgnitionCoil, IgnitionKey, Starter, WarnIcon } from "../components/art";
import { Backdrop, Burst, Kinetic, Pill, Road, SpeedLines, Sticker } from "../components/ui";

/* ---------- Mise en page commune de la révélation d'une pièce ---------- */
const PartReveal: React.FC<{
  f: number;
  num: string;
  name: string;
  nameSize?: number;
  role: string;
  art: React.ReactNode;
  artTop?: number;
}> = ({ f, num, name, nameSize = 112, role, art, artTop = 470 }) => {
  const artIn = pop(f, 0, 12, 110);
  const ring = ease(f, [0, 30], [0, 1]);
  return (
    <AbsoluteFill>
      <Backdrop variant="blue" />
      {/* cercle de fond */}
      <div
        style={{
          position: "absolute",
          left: 540 - 430,
          top: artTop + 330 - 430,
          width: 860,
          height: 860,
          borderRadius: "50%",
          background: "radial-gradient(circle at 40% 35%, #FFFFFF, #DCE8F3 70%)",
          boxShadow: "0 40px 90px rgba(0,0,0,0.4), 0 0 0 14px rgba(255,255,255,0.12)",
          transform: `scale(${ring})`,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle
          cx={540}
          cy={artTop + 330}
          r={480}
          fill="none"
          stroke={C.yellow}
          strokeWidth={5}
          strokeDasharray="4 26"
          strokeLinecap="round"
          transform={`rotate(${f * 0.8} 540 ${artTop + 330})`}
          opacity={ring}
        />
      </svg>
      {/* numéro */}
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 200,
          fontFamily: FONT_DISPLAY,
          fontSize: 190,
          color: C.yellow,
          lineHeight: 1,
          opacity: ease(f, [2, 12], [0, 1]),
          transform: `translateX(${ease(f, [2, 16], [-80, 0])}px)`,
        }}
      >
        {num}
        <span style={{ fontSize: 60, marginLeft: 10, fontFamily: FONT_SANS, fontWeight: 800, color: C.white, opacity: 0.6 }}>/03</span>
      </div>
      {/* illustration */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: artTop,
          height: 660,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${artIn}) translateY(${float(f, 12, 0.07)}px) rotate(${(1 - artIn) * -25}deg)`,
        }}
      >
        {art}
      </div>
      {/* nom de la pièce */}
      <div style={{ position: "absolute", top: artTop + 740, width: "100%", display: "flex", justifyContent: "center" }}>
        <Sticker text={name} start={10} size={nameSize} bg={C.yellow} color={C.ink} />
      </div>
      <div style={{ position: "absolute", top: artTop + 930, width: "100%", display: "flex", justifyContent: "center" }}>
        <Pill text={role} start={26} size={50} icon={<BoltIcon size={52} />} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Scène 3 : démarreur (230 images) ---------- */
export const SceneStarter: React.FC = () => {
  const f = useCurrentFrame();
  const REVEAL = 100;
  // Clé : tourne vers START, recule, retourne : la voiture ne démarre pas
  const turn = interpolate(f, [16, 28, 40, 52, 60, 72], [0, 1, 0.82, 1, 0.82, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const keyIn = pop(f, 0, 12, 140);
  const shake = f > 28 && f < 80 ? Math.sin(f * 5) * 5 : 0;
  const out = ease(f, [REVEAL - 12, REVEAL], [0, 1], true);
  const clics = [30, 54].map((t) => ({ t, s: pop(f, t, 8, 200), o: ease(f, [t + 14, t + 24], [1, 0]) }));
  return (
    <AbsoluteFill>
      {f < REVEAL && (
        <AbsoluteFill style={{ transform: `scale(${1 + out * 0.4})`, opacity: 1 - out }}>
          <Backdrop />
          <div style={{ position: "absolute", top: 210, width: "100%" }}>
            <Kinetic text={"ما حبتش\nتنود؟"} start={2} size={160} highlight={["تنود"]} />
          </div>
          <div style={{ position: "absolute", left: 540 - 210, top: 620, transform: `scale(${keyIn})` }}>
            <IgnitionKey turn={turn} width={420} />
          </div>
          <div style={{ position: "absolute", left: 540 - 330, top: 1170, transform: `translateX(${shake}px)` }}>
            <Car width={660} lightsOn={false} smoke={f > 34 ? ease(f, [34, 60], [0, 1]) * (0.6 + 0.4 * Math.sin(f * 0.4)) : 0} />
          </div>
          {clics.map(({ t, s, o }, i) => (
            <div
              key={t}
              style={{
                position: "absolute",
                left: i ? 640 : 120,
                top: i ? 1090 : 1060,
                fontFamily: FONT_AR,
                fontWeight: 900,
                fontSize: 110,
                color: C.yellow,
                transform: `scale(${s}) rotate(${i ? 10 : -12}deg)`,
                opacity: f >= t ? o : 0,
                textShadow: `6px 6px 0 ${C.ink}`,
              }}
            >
              تَك!
            </div>
          ))}
        </AbsoluteFill>
      )}
      {f >= REVEAL - 2 && (
        <PartReveal
          f={f - REVEAL}
          num="01"
          name="الديمارور"
          role="يدوّر الموتور"
          art={<Starter width={760} gearRot={(f - REVEAL) * 9} />}
        />
      )}
    </AbsoluteFill>
  );
};

/* ---------- Scène 4 : alternateur (230 images) ---------- */
export const SceneAlternator: React.FC = () => {
  const f = useCurrentFrame();
  const REVEAL = 100;
  const level = ease(f, [10, 80], [0.95, 0.07], true);
  const blink = f > 70 ? (Math.floor(f / 5) % 2 ? 1 : 0.25) : 0.25;
  const out = ease(f, [REVEAL - 12, REVEAL], [0, 1], true);
  const rf = f - REVEAL;
  const recharge = ease(rf, [40, 110], [0.07, 1], true);
  return (
    <AbsoluteFill>
      {f < REVEAL && (
        <AbsoluteFill style={{ transform: `scale(${1 + out * 0.4})`, opacity: 1 - out }}>
          <Backdrop />
          <div style={{ position: "absolute", top: 210, width: "100%" }}>
            <Kinetic text={"الباتري\nتفرغ؟"} start={2} size={170} highlight={["تفرغ"]} />
          </div>
          <div style={{ position: "absolute", left: 540 - 300, top: 680, transform: `scale(${pop(f, 0, 12, 130)}) rotate(${f > 70 ? Math.sin(f * 2) * 2 : 0}deg)` }}>
            <BigBattery level={level} width={600} />
          </div>
          {/* voyant batterie du tableau de bord */}
          <div
            style={{
              position: "absolute",
              left: 540 - 150,
              top: 1180,
              width: 300,
              height: 300,
              borderRadius: 60,
              background: C.ink,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${pop(f, 40, 10, 160)})`,
              boxShadow: `0 0 ${80 * blink}px ${C.red}`,
            }}
          >
            <div style={{ opacity: blink }}>
              <BatteryIcon size={200} color={C.red} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 540, top: 1330 }}>
            <Burst start={70} size={260} color={C.red} />
          </div>
        </AbsoluteFill>
      )}
      {f >= REVEAL - 2 && (
        <AbsoluteFill>
          <PartReveal f={rf} num="02" name="الألترناتور" role="يشارجي الباتري" art={<Alternator width={600} rot={rf * 8} />} />
          {/* flux d'énergie vers une petite batterie qui se recharge */}
          <div style={{ position: "absolute", right: 60, top: 230, transform: `scale(${pop(rf, 36, 12, 140)})` }}>
            <BigBattery level={recharge} width={250} />
          </div>
          {[0, 1, 2].map((i) => {
            const t = ((rf - 40 + i * 12) % 36) / 36;
            if (rf < 40 || rf > 115) return null;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: interpolate(t, [0, 1], [620, 880]),
                  top: interpolate(t, [0, 1], [700, 420]),
                  opacity: Math.sin(t * Math.PI),
                  transform: `scale(${0.6 + t * 0.4})`,
                }}
              >
                <BoltIcon size={80} />
              </div>
            );
          })}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ---------- Scène 5 : bobine d'allumage (180 images) ---------- */
export const SceneCoil: React.FC = () => {
  const f = useCurrentFrame();
  const REVEAL = 82;
  const STALL = 32;
  // vitesse : roule puis cale brutalement
  const speed = f < STALL ? 1 : ease(f, [STALL, STALL + 10], [1, 0]);
  // distance parcourue (intégrale approximative de la vitesse)
  const dist = f < STALL ? f : STALL + (f - STALL) * 0.3 * (1 - Math.min(1, (f - STALL) / 10)) + Math.min(5, (f - STALL) * 0.5);
  const jolt = f >= STALL && f < STALL + 14 ? Math.sin((f - STALL) * 1.8) * (14 - (f - STALL)) * 1.2 : 0;
  const out = ease(f, [REVEAL - 12, REVEAL], [0, 1], true);
  const rf = f - REVEAL;
  const spark = rf > 20 ? (Math.floor(rf / 3) % 3 === 0 ? 0.3 : 1) : 0;
  return (
    <AbsoluteFill>
      {f < REVEAL && (
        <AbsoluteFill style={{ transform: `scale(${1 + out * 0.4})`, opacity: 1 - out }}>
          <Backdrop />
          <SpeedLines speed={60 * speed} opacity={0.14 * speed} />
          <div style={{ position: "absolute", top: 210, width: "100%" }}>
            <Kinetic text={"ترقدلك\nفي الطريق؟"} start={2} size={160} highlight={["ترقدلك"]} />
          </div>
          <Road y={1350} speed={36} offset={dist} />
          <div style={{ position: "absolute", left: 540 - 330, top: 1065, transform: `rotate(${jolt * 0.25}deg) translateX(${jolt}px)`, transformOrigin: "80% 100%" }}>
            <Car width={660} wheelRot={dist * 22} lightsOn={f < STALL} smoke={f > STALL ? ease(f, [STALL, STALL + 20], [0, 1]) : 0} />
          </div>
          {/* bulle d'alerte */}
          <div
            style={{
              position: "absolute",
              left: 640,
              top: 800,
              width: 210,
              height: 210,
              borderRadius: "50%",
              background: C.white,
              border: `8px solid ${C.ink}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${pop(f, STALL + 2, 8, 200)})`,
            }}
          >
            <WarnIcon size={130} color={C.red} />
          </div>
          <div style={{ position: "absolute", left: 745, top: 905 }}>
            <Burst start={STALL + 2} size={220} color={C.red} />
          </div>
        </AbsoluteFill>
      )}
      {f >= REVEAL - 2 && (
        <PartReveal
          f={rf}
          num="03"
          name="البوبين دالوماج"
          nameSize={96}
          role="تعطي الشرارة"
          art={
            <div style={{ transform: "rotate(-28deg)" }}>
              <IgnitionCoil width={300} spark={spark} />
            </div>
          }
        />
      )}
    </AbsoluteFill>
  );
};
