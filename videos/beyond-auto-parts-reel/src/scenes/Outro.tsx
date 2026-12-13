import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT_DISPLAY, FONT_SANS, ease, float, pop } from "../theme";
import { Alternator, BeyondMark, IgnitionCoil, KoppelBox, Starter, WhatsGlyph } from "../components/art";
import { Backdrop, Burst, Kinetic, Pill, SpeedLines } from "../components/ui";

const Check: React.FC = () => (
  <svg width={46} height={46} viewBox="0 0 46 46">
    <circle cx={23} cy={23} r={23} fill={C.yellow} />
    <path d="M12,24 L20,32 L34,15" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ---------- Scène 6 : KOPPEL (230 images) ---------- */
export const SceneKoppel: React.FC = () => {
  const f = useCurrentFrame();
  const slam = pop(f, 2, 9, 180);
  const boxes = [
    { label: "Démarreur", art: <Starter width={190} gearRot={f * 6} />, d: 34, x: 40, y: 840, r: -7 },
    { label: "Alternateur", art: <Alternator width={140} rot={f * 6} />, d: 46, x: 380, y: 780, r: 0 },
    { label: "Bobine d'allumage", art: <IgnitionCoil width={58} spark={Math.floor(f / 3) % 3 ? 1 : 0} />, d: 58, x: 720, y: 840, r: 7 },
  ];
  return (
    <AbsoluteFill>
      <Backdrop bg={C.koppel} ray="rgba(255,255,255,0.08)" grid="rgba(0,0,0,0.08)" />
      <SpeedLines color={C.white} opacity={0.1} speed={30} />
      <div style={{ position: "absolute", top: 180, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 48, color: C.white, opacity: ease(f, [0, 10], [0, 1]) }}>
          Ces 3 pièces, retrouvez-les chez
        </div>
      </div>
      <div style={{ position: "absolute", left: 540, top: 400 }}>
        <Burst start={6} size={420} color={C.yellow} count={16} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 260,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT_DISPLAY,
          fontSize: 250,
          color: C.white,
          letterSpacing: 10,
          transform: `scale(${interpolate(slam, [0, 1], [2.4, 1])})`,
          opacity: Math.min(1, slam * 3),
          textShadow: `12px 12px 0 ${C.ink}`,
        }}
      >
        KOPPEL
      </div>
      <div style={{ position: "absolute", top: 560, width: "100%", display: "flex", justifyContent: "center" }}>
        <Pill text="Exclusivement chez Beyond Auto Parts" start={20} bg={C.ink} color={C.yellow} size={40} />
      </div>
      {boxes.map((b, i) => {
        const s = pop(f, b.d, 11, 130);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: b.x,
              top: b.y + (1 - s) * 900 + float(f, 10, 0.07, i * 1.7),
              transform: `rotate(${b.r * s}deg)`,
            }}
          >
            <KoppelBox width={320} label={b.label}>
              {b.art}
            </KoppelBox>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1250, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <Pill text="Qualité supérieure" start={100} bg={C.white} color={C.ink} size={42} icon={<Check />} />
        <Pill text="Prix accessible" start={122} bg={C.yellow} color={C.ink} size={42} icon={<Check />} />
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
  const msg = "Salam ! Marque : Renault\nModèle : Clio 4";
  const typed = Math.floor(interpolate(f, [26, 62], [0, msg.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const reply = pop(f, 84, 12, 160);
  const ring = 1 + 0.06 * Math.sin(f * 0.35);
  return (
    <AbsoluteFill>
      <Backdrop bg={C.paper} />
      <div style={{ position: "absolute", top: interpolate(shrink, [0, 1], [170, 120]), width: "100%", opacity: 1 - shrink }}>
        <Kinetic text={"Envoyez-nous\nmarque + modèle"} start={2} size={112} highlight={["marque", "modèle"]} highlightColor={C.greenDark} />
      </div>
      {/* téléphone */}
      <div
        style={{
          position: "absolute",
          left: 540 - 290,
          top: 500,
          width: 580,
          height: 1080,
          transform: `translateY(${(1 - phoneIn) * 1300 + float(f, 8, 0.06)}px) scale(${1 - shrink * 0.55}) translateY(${-shrink * 600}px) rotate(${-3 + shrink * 3}deg)`,
          opacity: 1 - shrink,
        }}
      >
        <div style={{ position: "absolute", inset: 0, background: C.ink, borderRadius: 80, boxShadow: `20px 24px 0 rgba(15,27,45,0.2)` }} />
        <div style={{ position: "absolute", inset: 22, borderRadius: 60, overflow: "hidden", background: "#ECE5DD" }}>
          <div style={{ height: 150, background: "#075E54", display: "flex", alignItems: "center", gap: 20, padding: "40px 30px 0" }}>
            <div style={{ width: 72, height: 72, borderRadius: "50%", background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BeyondMark size={64} />
            </div>
            <div style={{ color: C.white, fontFamily: FONT_SANS, fontWeight: 700, fontSize: 32 }}>
              Beyond Auto Parts
              <div style={{ fontSize: 22, fontWeight: 500, opacity: 0.8 }}>{f > 62 && f < 84 ? "en train d'écrire…" : "en ligne"}</div>
            </div>
          </div>
          {typed > 0 && (
            <div
              style={{
                position: "absolute",
                right: 26,
                top: 200,
                maxWidth: 440,
                background: "#DCF8C6",
                borderRadius: "28px 6px 28px 28px",
                padding: "20px 26px",
                fontFamily: FONT_SANS,
                fontWeight: 500,
                fontSize: 34,
                color: C.ink,
                whiteSpace: "pre-line",
                boxShadow: "0 3px 0 rgba(0,0,0,0.1)",
              }}
            >
              {msg.slice(0, typed)}
              {typed < msg.length && <span style={{ opacity: Math.floor(f / 4) % 2 }}>|</span>}
              {typed >= msg.length && <div style={{ fontSize: 20, textAlign: "right", color: "#34B7F1" }}>✓✓</div>}
            </div>
          )}
          <div
            style={{
              position: "absolute",
              left: 26,
              top: 400,
              maxWidth: 440,
              background: C.white,
              borderRadius: "6px 28px 28px 28px",
              padding: "20px 26px",
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 36,
              color: C.ink,
              transform: `scale(${reply})`,
              transformOrigin: "0 0",
              boxShadow: "0 3px 0 rgba(0,0,0,0.1)",
            }}
          >
            Khalli lba9i 3lina !
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: "#F0F0F0", display: "flex", alignItems: "center", padding: "0 24px", gap: 16 }}>
            <div style={{ flex: 1, height: 70, borderRadius: 35, background: C.white }} />
            <div style={{ width: 76, height: 76, borderRadius: "50%", background: "#128C7E" }} />
          </div>
        </div>
      </div>
      {/* bouton WhatsApp flottant */}
      {f < LOGO + 10 && (
        <div style={{ position: "absolute", right: 80, top: 1380, transform: `scale(${pop(f, 40, 9, 170) * ring * (1 - shrink)})` }}>
          <WhatsGlyph size={200} />
        </div>
      )}

      {/* Clôture : logo + CTA */}
      {f >= LOGO - 4 && <EndCard f={f - LOGO} whatsapp={whatsapp} />}
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ f: number; whatsapp: string }> = ({ f, whatsapp }) => {
  const logo = pop(f, 0, 10, 130);
  const btn = pop(f, 18, 10, 160);
  const pulse = 1 + 0.04 * Math.sin(f * 0.3);
  return (
    <AbsoluteFill>
      <SpeedLines opacity={0.08} speed={20} />
      <div style={{ position: "absolute", left: 540, top: 640 }}>
        <Burst start={2} size={360} color={C.yellow} count={14} />
      </div>
      <div style={{ position: "absolute", top: 420, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${logo})` }}>
        <BeyondMark size={300} rot={f * 0.8} />
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 150, lineHeight: 1, color: C.ink, marginTop: 30, letterSpacing: 4 }}>BEYOND</div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 800,
            fontSize: 58,
            letterSpacing: 18,
            color: C.ink,
            background: C.yellow,
            padding: "6px 20px 4px 38px",
            marginTop: 6,
          }}
        >
          AUTO PARTS
        </div>
      </div>
      <div style={{ position: "absolute", top: 1150, width: "100%", display: "flex", justifyContent: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            background: C.green,
            borderRadius: 999,
            padding: "26px 54px 26px 30px",
            border: `8px solid ${C.ink}`,
            boxShadow: `12px 12px 0 ${C.ink}`,
            transform: `scale(${btn * pulse})`,
          }}
        >
          <WhatsGlyph size={110} bg={C.white} fg={C.green} />
          <div style={{ fontFamily: FONT_SANS, color: C.white, lineHeight: 1.1 }}>
            <div style={{ fontWeight: 600, fontSize: 36 }}>Écrivez-nous sur WhatsApp</div>
            <div style={{ fontWeight: 800, fontSize: 56 }}>{whatsapp}</div>
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1420,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize: 44,
          color: C.inkSoft,
          opacity: ease(f, [30, 42], [0, 1]),
        }}
      >
        Marque + modèle = on s'occupe du reste
      </div>
    </AbsoluteFill>
  );
};
