import React from "react";
import { C } from "../theme";

/* Illustrations vectorielles 2D, style "flat + contour encre" commun à tout le Reel. */

const STROKE = C.ink;
const SW = 6;

/* ---------- Engrenage générique ---------- */
export const gearPath = (cx: number, cy: number, r: number, teeth: number, depth = 0.18) => {
  const pts: string[] = [];
  const steps = teeth * 4;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const outer = i % 4 === 1 || i % 4 === 2;
    const rr = outer ? r : r * (1 - depth);
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
};

/* ---------- Voiture vue de profil ---------- */
export const Car: React.FC<{
  width?: number;
  wheelRot?: number;
  body?: string;
  lightsOn?: boolean;
  smoke?: number; // 0..1
}> = ({ width = 600, wheelRot = 0, body = C.yellow, lightsOn = true, smoke = 0 }) => {
  const Wheel = ({ x }: { x: number }) => (
    <g transform={`rotate(${wheelRot} ${x} 195)`}>
      <circle cx={x} cy={195} r={44} fill={C.ink} />
      <circle cx={x} cy={195} r={24} fill={C.steel} stroke={STROKE} strokeWidth={5} />
      {[0, 72, 144, 216, 288].map((a) => (
        <line
          key={a}
          x1={x}
          y1={195}
          x2={x + Math.cos((a * Math.PI) / 180) * 20}
          y2={195 + Math.sin((a * Math.PI) / 180) * 20}
          stroke={STROKE}
          strokeWidth={5}
          strokeLinecap="round"
        />
      ))}
      <circle cx={x} cy={195} r={6} fill={C.ink} />
    </g>
  );
  return (
    <svg width={width} height={(width * 270) / 600} viewBox="0 0 600 270" overflow="visible">
      {smoke > 0 &&
        [0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={20 - i * 34 - smoke * 30}
            cy={176 - i * 18 - smoke * 20}
            r={14 + i * 9 + smoke * 10}
            fill={C.steel}
            opacity={(1 - i * 0.28) * smoke * 0.8}
          />
        ))}
      <ellipse cx={300} cy={246} rx={270} ry={12} fill={C.ink} opacity={0.15} />
      <path
        d="M40,192 L40,150 Q45,125 80,118 L170,108 L228,60 Q244,46 270,46 L400,46 Q426,46 442,62 L496,112 L546,122 Q572,128 574,152 L574,192 Z"
        fill={body}
        stroke={STROKE}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      <path d="M192,108 L240,68 Q248,60 262,60 L328,60 L328,108 Z" fill="#BFE3F2" stroke={STROKE} strokeWidth={5} strokeLinejoin="round" />
      <path d="M344,60 L404,60 Q418,60 428,70 L466,108 L344,108 Z" fill="#BFE3F2" stroke={STROKE} strokeWidth={5} strokeLinejoin="round" />
      <path d="M200,80 L214,70" stroke={C.white} strokeWidth={6} strokeLinecap="round" />
      <line x1={336} y1={56} x2={336} y2={186} stroke={STROKE} strokeWidth={4} />
      <rect x={280} y={124} width={30} height={8} rx={4} fill={STROKE} />
      <rect x={396} y={124} width={30} height={8} rx={4} fill={STROKE} />
      <path d="M40,160 L574,160" stroke={STROKE} strokeWidth={3} opacity={0.35} />
      <rect x={544} y={130} width={26} height={16} rx={5} fill={lightsOn ? "#FFF4B8" : C.steel} stroke={STROKE} strokeWidth={4} />
      <rect x={38} y={134} width={14} height={18} rx={4} fill={C.red} stroke={STROKE} strokeWidth={4} />
      {lightsOn && <path d="M576,138 L660,118 L660,168 Z" fill="#FFF4B8" opacity={0.45} />}
      <circle cx={150} cy={195} r={54} fill={C.ink} opacity={0.0} />
      <Wheel x={150} />
      <Wheel x={458} />
    </svg>
  );
};

/* ---------- Icônes de voyants ---------- */
export const EngineIcon: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = C.orange }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path
      d="M14,40 h10 v-8 h30 v8 h10 l8,8 h8 v-8 h8 v34 h-8 v-8 h-8 v12 h-44 l-10,-10 v-8 h-4 v12 h-8 v-36 h8 v12 h4 z"
      fill="none"
      stroke={color}
      strokeWidth={7}
      strokeLinejoin="round"
    />
    <path d="M30,24 h18" stroke={color} strokeWidth={7} strokeLinecap="round" />
  </svg>
);

export const BatteryIcon: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = C.red }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x={12} y={30} width={76} height={50} rx={6} fill="none" stroke={color} strokeWidth={7} />
    <rect x={22} y={20} width={14} height={10} fill={color} />
    <rect x={64} y={20} width={14} height={10} fill={color} />
    <path d="M24,54 h16 M32,46 v16 M60,54 h16" stroke={color} strokeWidth={7} strokeLinecap="round" />
  </svg>
);

export const WarnIcon: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = C.yellow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50,12 L92,86 H8 Z" fill="none" stroke={color} strokeWidth={8} strokeLinejoin="round" />
    <path d="M50,40 v22" stroke={color} strokeWidth={9} strokeLinecap="round" />
    <circle cx={50} cy={74} r={5} fill={color} />
  </svg>
);

export const BoltIcon: React.FC<{ size?: number; color?: string; stroke?: string }> = ({
  size = 80,
  color = C.yellow,
  stroke = C.ink,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
    <path
      d="M58,4 L18,58 H46 L38,96 L82,38 H54 Z"
      fill={color}
      stroke={stroke}
      strokeWidth={6}
      strokeLinejoin="round"
    />
  </svg>
);

/* ---------- Tableau de bord ---------- */
const Gauge: React.FC<{ cx: number; cy: number; r: number; value: number; label: string; red?: boolean }> = ({
  cx,
  cy,
  r,
  value,
  label,
}) => {
  const start = 135;
  const sweep = 270;
  const ticks = Array.from({ length: 11 }, (_, i) => start + (sweep / 10) * i);
  const needle = start + sweep * value;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 14} fill="#16243A" stroke="#34465F" strokeWidth={6} />
      <circle cx={cx} cy={cy} r={r} fill="#0A1424" />
      {ticks.map((a, i) => {
        const rad = (a * Math.PI) / 180;
        const r1 = r - 8;
        const r2 = i % 2 === 0 ? r - 34 : r - 22;
        return (
          <line
            key={i}
            x1={cx + Math.cos(rad) * r1}
            y1={cy + Math.sin(rad) * r1}
            x2={cx + Math.cos(rad) * r2}
            y2={cy + Math.sin(rad) * r2}
            stroke={i >= 8 ? C.red : "#DDE6F2"}
            strokeWidth={i % 2 === 0 ? 6 : 3}
            strokeLinecap="round"
          />
        );
      })}
      <g transform={`rotate(${needle} ${cx} ${cy})`}>
        <path d={`M${cx - 10},${cy} L${cx + r - 30},${cy - 3} L${cx + r - 30},${cy + 3} Z`} fill={C.orange} />
      </g>
      <circle cx={cx} cy={cy} r={16} fill="#34465F" stroke={C.orange} strokeWidth={4} />
      <text x={cx} y={cy + r * 0.55} textAnchor="middle" fill="#8FA2BE" fontSize={22} fontFamily="sans-serif" fontWeight={700}>
        {label}
      </text>
    </g>
  );
};

export const Dashboard: React.FC<{
  width?: number;
  rpm: number;
  speed: number;
  lights: number[]; // intensité 0..1 par voyant : batterie, moteur, alerte
}> = ({ width = 900, rpm, speed, lights }) => {
  const icons = [
    { El: BatteryIcon, color: C.red },
    { El: EngineIcon, color: C.orange },
    { El: WarnIcon, color: C.yellow },
  ];
  return (
    <svg width={width} height={(width * 520) / 900} viewBox="0 0 900 520" overflow="visible">
      <path d="M30,120 Q450,-20 870,120 L870,470 Q870,510 830,510 L70,510 Q30,510 30,470 Z" fill={C.ink} stroke="#000" strokeWidth={4} />
      <path d="M60,140 Q450,20 840,140 L840,470 L60,470 Z" fill="#101F35" />
      <Gauge cx={235} cy={300} r={150} value={rpm} label="RPM x1000" />
      <Gauge cx={665} cy={300} r={150} value={speed} label="KM/H" />
      {icons.map(({ El, color }, i) => {
        const v = lights[i] ?? 0;
        const x = 410;
        const y = 150 + i * 105;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle cx={40} cy={40} r={46} fill={color} opacity={v * 0.28} />
            <g opacity={0.25 + v * 0.75}>
              <El size={80} color={v > 0.05 ? color : "#3B4C66"} />
            </g>
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- Batterie (jauge de charge) ---------- */
export const BigBattery: React.FC<{ level: number; width?: number }> = ({ level, width = 360 }) => {
  const lv = Math.max(0, Math.min(1, level));
  const col = lv > 0.5 ? C.green : lv > 0.25 ? C.yellow : C.red;
  return (
    <svg width={width} height={(width * 220) / 360} viewBox="0 0 360 220">
      <rect x={20} y={40} width={320} height={170} rx={22} fill={C.ink} stroke={C.ink} strokeWidth={SW} />
      <rect x={60} y={14} width={50} height={30} rx={6} fill={C.ink} />
      <rect x={250} y={14} width={50} height={30} rx={6} fill={C.ink} />
      <rect x={40} y={60} width={280} height={130} rx={12} fill="#1B2A42" />
      <rect x={40} y={60} width={280 * lv} height={130} rx={12} fill={col} />
      <text x={180} y={150} textAnchor="middle" fontSize={60} fontWeight={800} fill={C.white} fontFamily="sans-serif">
        {Math.round(lv * 100)}%
      </text>
    </svg>
  );
};

/* ---------- Clé + barillet de contact ---------- */
export const IgnitionKey: React.FC<{ turn: number; width?: number }> = ({ turn, width = 420 }) => (
  <svg width={width} height={width} viewBox="0 0 420 420">
    <circle cx={210} cy={210} r={170} fill={C.inkSoft} stroke={C.ink} strokeWidth={SW} />
    <circle cx={210} cy={210} r={130} fill="#1B2A42" />
    {[
      { a: -120, t: "OFF" },
      { a: -60, t: "ACC" },
      { a: 0, t: "ON" },
      { a: 50, t: "START" },
    ].map(({ a, t }) => {
      const rad = ((a - 90) * Math.PI) / 180;
      return (
        <text
          key={t}
          x={210 + Math.cos(rad) * 150}
          y={216 + Math.sin(rad) * 150}
          textAnchor="middle"
          fontSize={t === "START" ? 20 : 22}
          fontWeight={800}
          fill={t === "START" ? C.yellow : "#C9D4E5"}
          fontFamily="sans-serif"
        >
          {t}
        </text>
      );
    })}
    <g transform={`rotate(${-120 + turn * 170} 210 210)`}>
      <rect x={196} y={130} width={28} height={160} rx={10} fill={C.steel} stroke={C.ink} strokeWidth={5} />
      <rect x={150} y={70} width={120} height={80} rx={34} fill={C.ink} />
      <circle cx={210} cy={100} r={12} fill={C.steelDark} />
    </g>
    <circle cx={210} cy={210} r={20} fill={C.ink} />
  </svg>
);

/* ---------- Démarreur ---------- */
export const Starter: React.FC<{ width?: number; gearRot?: number; body?: string }> = ({
  width = 620,
  gearRot = 0,
  body = C.steel,
}) => (
  <svg width={width} height={(width * 340) / 620} viewBox="0 0 620 340" overflow="visible">
    {/* bride de fixation */}
    <path d="M150,70 L190,50 L190,290 L150,270 Z" fill={C.steelDark} stroke={STROKE} strokeWidth={SW} strokeLinejoin="round" />
    {/* corps moteur */}
    <rect x={190} y={110} width={330} height={170} rx={30} fill={body} stroke={STROKE} strokeWidth={SW} />
    {[250, 310, 370, 430].map((x) => (
      <line key={x} x1={x} y1={118} x2={x} y2={272} stroke={STROKE} strokeWidth={3} opacity={0.3} />
    ))}
    <rect x={500} y={130} width={50} height={130} rx={16} fill={C.steelDark} stroke={STROKE} strokeWidth={SW} />
    {/* solénoïde */}
    <rect x={220} y={30} width={260} height={90} rx={40} fill="#C7CFDB" stroke={STROKE} strokeWidth={SW} />
    <rect x={480} y={52} width={36} height={46} rx={10} fill={C.steelDark} stroke={STROKE} strokeWidth={SW} />
    <circle cx={300} cy={30} r={16} fill={C.copper} stroke={STROKE} strokeWidth={5} />
    <circle cx={390} cy={30} r={16} fill={C.copper} stroke={STROKE} strokeWidth={5} />
    {/* arbre + pignon */}
    <rect x={70} y={180} width={90} height={30} rx={8} fill={C.steelDark} stroke={STROKE} strokeWidth={5} />
    <path d={gearPath(80, 195, 52, 10)} fill="#D9DEE6" stroke={STROKE} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${gearRot} 80 195)`} />
    <circle cx={80} cy={195} r={14} fill={C.ink} />
    <path d="M226,48 h120" stroke={C.white} strokeWidth={8} strokeLinecap="round" opacity={0.6} />
    <path d="M214,140 v80" stroke={C.white} strokeWidth={10} strokeLinecap="round" opacity={0.5} />
  </svg>
);

/* ---------- Alternateur ---------- */
export const Alternator: React.FC<{ width?: number; rot?: number }> = ({ width = 520, rot = 0 }) => (
  <svg width={width} height={width} viewBox="0 0 520 520" overflow="visible">
    {/* oreilles de fixation */}
    <circle cx={90} cy={110} r={40} fill={C.steelDark} stroke={STROKE} strokeWidth={SW} />
    <circle cx={430} cy={410} r={40} fill={C.steelDark} stroke={STROKE} strokeWidth={SW} />
    <circle cx={90} cy={110} r={14} fill={C.ink} />
    <circle cx={430} cy={410} r={14} fill={C.ink} />
    {/* carter */}
    <circle cx={260} cy={260} r={200} fill={C.steel} stroke={STROKE} strokeWidth={SW} />
    <circle cx={260} cy={260} r={168} fill="#B5BFCD" stroke={STROKE} strokeWidth={4} />
    {/* ventilateur interne en rotation */}
    <g transform={`rotate(${rot} 260 260)`}>
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d="M260,260 L268,112 Q292,116 300,130 Z"
          fill={C.steelDark}
          stroke={STROKE}
          strokeWidth={3}
          transform={`rotate(${i * 30} 260 260)`}
        />
      ))}
    </g>
    {/* poulie */}
    <g transform={`rotate(${rot * 1.5} 260 260)`}>
      <circle cx={260} cy={260} r={78} fill={C.ink} />
      <circle cx={260} cy={260} r={64} fill="#3A4A62" stroke={C.steel} strokeWidth={4} strokeDasharray="14 10" />
      <circle cx={260} cy={260} r={42} fill={C.ink} stroke="#5F708A" strokeWidth={4} />
      <path d="M260,226 v68 M226,260 h68" stroke="#5F708A" strokeWidth={6} />
    </g>
    <circle cx={260} cy={260} r={14} fill={C.yellow} stroke={STROKE} strokeWidth={4} />
    {/* borne B+ */}
    <rect x={410} y={150} width={60} height={40} rx={10} fill={C.copper} stroke={STROKE} strokeWidth={5} />
    <path d="M130,170 A160,160 0 0 1 200,110" stroke={C.white} strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.6} />
  </svg>
);

/* ---------- Bobine d'allumage (type crayon) ---------- */
export const IgnitionCoil: React.FC<{ width?: number; spark?: number }> = ({ width = 300, spark = 0 }) => (
  <svg width={width} height={(width * 560) / 300} viewBox="0 0 300 560" overflow="visible">
    {/* tête / connecteur */}
    <rect x={40} y={20} width={220} height={110} rx={18} fill={C.ink} stroke={STROKE} strokeWidth={SW} />
    <rect x={210} y={45} width={70} height={56} rx={10} fill={C.inkSoft} stroke={STROKE} strokeWidth={5} />
    <rect x={240} y={60} width={26} height={26} rx={4} fill={C.yellow} />
    <circle cx={80} cy={75} r={16} fill={C.steel} stroke={STROKE} strokeWidth={4} />
    <path d="M70,40 h100" stroke="#3A4A62" strokeWidth={8} strokeLinecap="round" />
    {/* corps */}
    <rect x={100} y={128} width={100} height={260} rx={14} fill="#2C3B52" stroke={STROKE} strokeWidth={SW} />
    {[170, 210, 250, 290, 330].map((y) => (
      <line key={y} x1={104} y1={y} x2={196} y2={y} stroke="#4A5D7A" strokeWidth={4} />
    ))}
    <path d="M118,140 v230" stroke={C.white} strokeWidth={8} strokeLinecap="round" opacity={0.25} />
    {/* capuchon caoutchouc */}
    <path d="M108,386 h84 l-10,110 h-64 Z" fill={C.red} stroke={STROKE} strokeWidth={SW} strokeLinejoin="round" />
    <rect x={138} y={494} width={24} height={30} fill={C.steel} stroke={STROKE} strokeWidth={4} />
    {/* étincelles */}
    {spark > 0 &&
      [-50, 0, 50].map((a, i) => (
        <g key={a} transform={`translate(150 530) rotate(${a}) scale(${spark})`} opacity={spark}>
          <path d={`M0,10 L-10,40 L6,44 L-6,${80 + i * 6}`} stroke={C.yellow} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        </g>
      ))}
  </svg>
);

/* ---------- Téléphone + logo WhatsApp ---------- */
export const WhatsGlyph: React.FC<{ size?: number; bg?: string; fg?: string }> = ({ size = 120, bg = C.green, fg = C.white }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50,8 A42,42 0 1 1 22,82 L8,92 L14,74 A42,42 0 0 1 50,8 Z" fill={bg} />
    <path
      d="M36,30 q-6,2 -6,10 q2,16 18,26 q10,6 16,2 q4,-3 2,-7 l-8,-5 q-3,-1 -5,2 l-2,2 q-8,-4 -12,-12 l2,-2 q3,-2 1,-5 l-4,-9 q-1,-2 -2,-2 Z"
      fill={fg}
    />
  </svg>
);

/* ---------- Boîte produit KOPPEL (aplat 2D avec fausse profondeur) ---------- */
export const KoppelBox: React.FC<{ width?: number; label: string; children?: React.ReactNode }> = ({
  width = 300,
  label,
  children,
}) => (
  <div style={{ width, position: "relative" }}>
    <svg width={width} height={width * 1.2} viewBox="0 0 300 360" style={{ position: "absolute", inset: 0 }} overflow="visible">
      <path d="M34,74 L74,34 H304 V324 L264,364 H34 Z" fill="rgba(0,0,0,0.22)" />
      <path d="M20,60 L60,20 H290 L250,60 Z" fill="#F15A4F" stroke={STROKE} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M250,60 L290,20 V310 L250,350 Z" fill="#A81A14" stroke={STROKE} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={20} y={60} width={230} height={290} fill={C.koppel} stroke={STROKE} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={20} y={60} width={230} height={62} fill={C.ink} />
      <text x={135} y={104} textAnchor="middle" fill={C.white} fontSize={40} fontFamily="Anton, sans-serif" letterSpacing={4}>
        KOPPEL
      </text>
      <rect x={38} y={138} width={194} height={150} rx={12} fill={C.white} />
      <rect x={20} y={300} width={230} height={50} fill={C.yellow} stroke={STROKE} strokeWidth={4} />
      <text x={135} y={334} textAnchor="middle" fill={C.ink} fontSize={label.length > 11 ? 17 : 22} fontWeight={800} fontFamily="sans-serif">
        {label}
      </text>
    </svg>
    <div
      style={{
        position: "absolute",
        left: (38 / 300) * width,
        top: (138 / 300) * width,
        width: (194 / 300) * width,
        height: (150 / 300) * width,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}
    </div>
    <div style={{ height: width * 1.2 }} />
  </div>
);

/* ---------- Logo Beyond Auto Parts (provisoire) ---------- */
export const BeyondMark: React.FC<{ size?: number; rot?: number }> = ({ size = 160, rot = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 160 160">
    <g transform={`rotate(${rot} 80 80)`}>
      <path d={gearPath(80, 80, 74, 12, 0.16)} fill={C.yellow} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    </g>
    <circle cx={80} cy={80} r={44} fill={C.ink} />
    <path d="M62,56 L92,80 L62,104" stroke={C.yellow} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M84,56 L114,80 L84,104" stroke={C.white} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
  </svg>
);
