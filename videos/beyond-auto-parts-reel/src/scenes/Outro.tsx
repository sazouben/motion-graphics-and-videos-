import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT_AR, FONT_SANS, ease, float, pop } from "../theme";
import { Alternator, BeyondLogo, BeyondMark, IgnitionCoil, KoppelBox, KoppelLogo, Starter, WhatsGlyph } from "../components/art";
import { Backdrop, Burst, Kinetic, Pill } from "../components/ui";

const Check: React.FC<{ bg?: string; fg?: string }> = ({ bg = C.yellow, fg = C.ink }) => (
  <svg width={50} height={50} viewBox="0 0 46 46">
    <circle cx={23} cy={23} r={23} fill={bg} />
    <path d="M12,24 L20,32 L34,15" stroke={fg} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ---------- Scène 6 : KOPPEL (230 images) ---------- */
export const SceneKoppel: React.FC = () => {
  const f = useCurrentFrame();
  const slam = pop(f, 8, 10, 170);
  const sweep = interpolate(f, [22, 46], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const excl = pop(f, 26, 12, 140);
  const boxes = [
    { art: <Starter width={170} gearRot={f * 6} />, d: 40, x: 50, y: 900, r: -6 },
    { art: <Alternator width={120} rot={f * 6} />, d: 52, x: 390, y: 860, r: 0 },
    { art: <IgnitionCoil width={52} spark={Math.floor(f / 3) % 3 ? 1 : 0} />, d: 64, x: 730, y: 900, r: 6 },
  ];
  return (
    <AbsoluteFill>
      <Backdrop variant="koppel" />
      <div style={{ position: "absolute", top: 150, width: "100%" }}>
        <Kinetic text="تلقاهم كامل عند" start={0} size={74} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 440 }}>
        <Burst start={10} size={460} color={C.yellow} count={16} />
      </div>
      {/* logo KOPPEL mis en avant */}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 300,
          transform: `scale(${interpolate(slam, [0, 1], [1.8, 1])})`,
          opacity: Math.min(1, slam * 3),
          boxShadow: "0 30px 80px rgba(0,0,0,0.45), 0 0 0 8px rgba(255,255,255,0.9)",
          overflow: "hidden",
          lineHeight: 0,
        }}
      >
        <KoppelLogo width={860} />
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${sweep}%`,
            width: "14%",
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
            transform: "skewX(-20deg)",
          }}
        />
      </div>
      {/* exclusivité Beyond Auto Parts */}
      <div
        style={{
          position: "absolute",
          top: 640,
          width: "100%",
          display: "flex",
          flexDirection: "row-reverse",
          justifyContent: "center",
          alignItems: "center",
          gap: 26,
          transform: `scale(${excl})`,
          opacity: Math.min(1, excl * 2),
        }}
      >
        <div style={{ fontFamily: FONT_AR, fontWeight: 900, fontSize: 64, color: C.yellow, direction: "rtl" }}>حصريا عند</div>
        <BeyondLogo width={400} />
      </div>
      {boxes.map((b, i) => {
        const s = pop(f, b.d, 11, 130);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: b.x,
              top: b.y + (1 - s) * 1000 + float(f, 10, 0.07, i * 1.7),
              transform: `rotate(${b.r * s}deg)`,
            }}
          >
            <KoppelBox width={300}>{b.art}</KoppelBox>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1360, width: "100%", display: "flex", flexDirection: "row-reverse", justifyContent: "center", gap: 28 }}>
        <Pill text="جودة عالية" start={100} bg={C.white} color={C.koppel} size={54} icon={<Check bg={C.koppel} fg={C.white} />} />
        <Pill text="سعر مناسب" start={118} bg={C.yellow} color={C.ink} size={54} icon={<Check bg={C.ink} fg={C.yellow} />} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Scène 7 : appel à l'action WhatsApp + logo (210 images) ---------- */
export const SceneCta: React.FC<{ whatsapp: string }> = ({ whatsapp }) => {
  const f = useCurrentFrame();
  const phoneIn = pop(f, 0, 13, 110);
  const LOGO = 128;
  const shrink = ease(f, [LOGO - 6, LOGO + 12], [0, 1], true);
  const msg = "سلام! الماركة: رونو\nالموديل: كليو 4";
  const typed = Math.floor(interpolate(f, [26, 62], [0, msg.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const reply = pop(f, 84, 12, 160);
  const ring = 1 + 0.06 * Math.sin(f * 0.35);
  const bubble: React.CSSProperties = {
    position: "absolute",
    maxWidth: 440,
    padding: "16px 26px 20px",
    fontFamily: FONT_AR,
    fontWeight: 700,
    fontSize: 38,
    lineHeight: 1.45,
    color: C.ink,
    direction: "rtl",
    whiteSpace: "pre-line",
    boxShadow: "0 3px 0 rgba(0,0,0,0.1)",
  };
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", top: interpolate(shrink, [0, 1], [150, 100]), width: "100%", opacity: 1 - shrink }}>
        <Kinetic text={"ابعثلنا الماركة\nو الموديل"} start={2} size={120} highlight={["الماركة", "الموديل"]} />
      </div>
      {/* téléphone */}
      <div
        style={{
          position: "absolute",
          left: 540 - 290,
          top: 560,
          width: 580,
          height: 1060,
          transform: `translateY(${(1 - phoneIn) * 1300 + float(f, 8, 0.06)}px) scale(${1 - shrink * 0.55}) translateY(${-shrink * 600}px) rotate(${-3 + shrink * 3}deg)`,
          opacity: 1 - shrink,
        }}
      >
        <div style={{ position: "absolute", inset: 0, background: "#0B1230", borderRadius: 80, boxShadow: "0 40px 100px rgba(0,0,0,0.5), 0 0 0 4px rgba(255,255,255,0.15)" }} />
        <div style={{ position: "absolute", inset: 22, borderRadius: 60, overflow: "hidden", background: "#ECE5DD" }}>
          <div style={{ height: 150, background: "#075E54", display: "flex", alignItems: "center", gap: 20, padding: "40px 30px 0" }}>
            <div style={{ width: 76, height: 76, borderRadius: "50%", background: C.navy, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BeyondMark size={60} />
            </div>
            <div style={{ color: C.white, fontFamily: FONT_SANS, fontWeight: 700, fontSize: 32 }}>
              Beyond Auto Parts
              <div style={{ fontSize: 24, fontWeight: 500, opacity: 0.8, fontFamily: FONT_AR }}>{f > 62 && f < 84 ? "راه يكتب…" : "متصل"}</div>
            </div>
          </div>
          {typed > 0 && (
            <div style={{ ...bubble, right: 26, top: 200, background: "#DCF8C6", borderRadius: "28px 6px 28px 28px" }}>
              {msg.slice(0, typed)}
              {typed >= msg.length && <div style={{ fontSize: 20, textAlign: "left", color: "#34B7F1", fontFamily: FONT_SANS }}>✓✓</div>}
            </div>
          )}
          <div style={{ ...bubble, left: 26, top: 440, background: C.white, borderRadius: "6px 28px 28px 28px", fontWeight: 900, transform: `scale(${reply})`, transformOrigin: "0 0" }}>
            خلّي الباقي علينا!
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: "#F0F0F0", display: "flex", alignItems: "center", padding: "0 24px", gap: 16 }}>
            <div style={{ flex: 1, height: 70, borderRadius: 35, background: C.white }} />
            <div style={{ width: 76, height: 76, borderRadius: "50%", background: "#128C7E" }} />
          </div>
        </div>
      </div>
      {/* bouton WhatsApp flottant */}
      {f < LOGO + 10 && (
        <div style={{ position: "absolute", left: 70, top: 1420, transform: `scale(${pop(f, 40, 9, 170) * ring * (1 - shrink)})` }}>
          <WhatsGlyph size={190} />
        </div>
      )}

      {/* Clôture : logo + CTA */}
      {f >= LOGO - 4 && <EndCard f={f - LOGO} whatsapp={whatsapp} />}
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ f: number; whatsapp: string }> = ({ f, whatsapp }) => {
  const logo = pop(f, 0, 12, 120);
  const btn = pop(f, 20, 10, 160);
  const pulse = 1 + 0.035 * Math.sin(f * 0.3);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540, top: 640 }}>
        <Burst start={2} size={420} color={C.yellow} count={16} />
      </div>
      <div style={{ position: "absolute", top: 460, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${logo}) translateY(${float(f, 6, 0.05)}px)` }}>
        <BeyondLogo width={980} gearRot={(1 - logo) * -40} />
      </div>
      <div style={{ position: "absolute", top: 1010, width: "100%" }}>
        <Kinetic text="خلّي الباقي علينا" start={10} size={92} color={C.yellow} />
      </div>
      <div style={{ position: "absolute", top: 1220, width: "100%", display: "flex", justifyContent: "center" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "row-reverse",
            alignItems: "center",
            gap: 24,
            background: C.green,
            borderRadius: 999,
            padding: "22px 30px 22px 54px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.4), 0 0 0 6px rgba(255,255,255,0.9)",
            transform: `scale(${btn * pulse})`,
          }}
        >
          <WhatsGlyph size={110} bg={C.white} fg={C.green} />
          <div style={{ color: C.white, lineHeight: 1.15, textAlign: "right" }}>
            <div style={{ fontFamily: FONT_AR, fontWeight: 800, fontSize: 40, direction: "rtl" }}>راسلونا على واتساب</div>
            <div style={{ fontFamily: FONT_SANS, fontWeight: 800, fontSize: 54, direction: "ltr" }}>{whatsapp}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
