/* Product pictures.
   1. If you put a photo in  public/images/  named after the product (for example
      "monstera-deliciosa.jpg"), that real photo is shown automatically.
   2. A product's `image` field can also point to any photo URL.
   3. Otherwise a drawn illustration (chosen by the `art` key) is used. */
import { useState } from "react";

export const slugify = (name) =>
  name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

const G = { deep: "#1F4D35", dark: "#2C5E3F", mid: "#3F8059", light: "#5FA374", pale: "#8CC09A" };
const RAD = Math.PI / 180;
const LEAF = "M0 0 C-9 -4 -11 -16 0 -24 C11 -16 9 -4 0 0Z";

/* ---------- helpers ---------- */
const bez = (p, t) => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]);
};
const bezTan = (p, t) => {
  const u = 1 - t;
  return [0, 1].map((k) => 3 * u * u * (p[1][k] - p[0][k]) + 6 * u * t * (p[2][k] - p[1][k]) + 3 * t * t * (p[3][k] - p[2][k]));
};
const pathD = (p) => `M${p[0]} C${p[1]} ${p[2]} ${p[3]}`;

function Leaf({ x, y, r = 0, s = 1, fill = G.mid, d = LEAF }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d={d} fill={fill} />
    </g>
  );
}

function Vine({ p, n = 6, stem = G.deep, sw = 2.5, leaf = LEAF, s = 1, fills = [G.mid, G.light], spread = 55, from = 0.15 }) {
  const items = [];
  for (let i = 0; i < n; i++) {
    const t = from + (1 - from) * (n === 1 ? 1 : i / (n - 1));
    const [x, y] = bez(p, t);
    const [dx, dy] = bezTan(p, t);
    const th = Math.atan2(dy, dx) / RAD;
    items.push(<Leaf key={i} x={x} y={y} r={th + 90 + (i % 2 ? 1 : -1) * spread} s={s} fill={fills[i % fills.length]} d={leaf} />);
  }
  const [ex, ey] = bez(p, 1);
  const [tx, ty] = bezTan(p, 1);
  items.push(<Leaf key="end" x={ex} y={ey} r={Math.atan2(ty, tx) / RAD + 90} s={s * 1.1} fill={fills[0]} d={leaf} />);
  return (
    <g>
      <path d={pathD(p)} fill="none" stroke={stem} strokeWidth={sw} strokeLinecap="round" />
      {items}
    </g>
  );
}

function Frond({ p, w = 10, dash = "3 2", fill = G.mid, rib = G.deep }) {
  return (
    <g>
      <path d={pathD(p)} fill="none" stroke={fill} strokeWidth={w} strokeDasharray={dash} />
      <path d={pathD(p)} fill="none" stroke={rib} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function Flower({ x, y, r = 1, petal = "#F4C4D8", center = "#C23E7A" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-8" rx="6.5" ry="9" fill={petal} transform={`rotate(${a})`} />
      ))}
      <circle r="4" fill={center} />
    </g>
  );
}

/* ---------- pot shapes (rim near y = 122) ---------- */
const PotClassic = ({ fill }) => (
  <g>
    <path d="M64 134 H136 L127 182 H73 Z" fill={fill} />
    <rect x="57" y="122" width="86" height="16" rx="5" fill={fill} />
    <rect x="57" y="122" width="86" height="16" rx="5" fill="#000" opacity="0.08" />
    <path d="M70 142 L76 176" stroke="#fff" strokeOpacity="0.18" strokeWidth="4" strokeLinecap="round" />
  </g>
);
const PotRound = ({ fill }) => (
  <g>
    <path d="M60 134 H140 C140 162 124 182 100 182 C76 182 60 162 60 134Z" fill={fill} />
    <rect x="55" y="124" width="90" height="14" rx="7" fill={fill} />
    <rect x="55" y="124" width="90" height="14" rx="7" fill="#000" opacity="0.07" />
    <path d="M70 148 C72 160 78 170 86 175" stroke="#fff" strokeOpacity="0.2" strokeWidth="4" strokeLinecap="round" fill="none" />
  </g>
);
const PotTall = ({ fill }) => (
  <g>
    <path d="M72 130 H128 L123 182 H77 Z" fill={fill} />
    <rect x="67" y="122" width="66" height="12" rx="4" fill={fill} />
    <rect x="67" y="122" width="66" height="12" rx="4" fill="#000" opacity="0.07" />
    <path d="M80 140 V174" stroke="#fff" strokeOpacity="0.18" strokeWidth="4" strokeLinecap="round" />
  </g>
);
const POT_SHAPES = { classic: PotClassic, round: PotRound, tall: PotTall };

/* ---------- plant foliage (drawn behind the pot, base at y = 126) ---------- */
const HEART = "M0 0 C-30 -4 -38 -40 -8 -58 L0 -64 L8 -58 C38 -40 30 -4 0 0Z";
const BIG = "M0 0 C-18 -6 -22 -34 -4 -48 L0 -50 L4 -48 C22 -34 18 -6 0 0Z";
const SLIM = "M0 0 C-9 -8 -10 -34 0 -54 C10 -34 9 -8 0 0Z";
const BLADE = "M0 0 C-5 -10 -4 -30 0 -44 C4 -30 5 -10 0 0Z";
const ROUND = "M0 0 C-10 -2 -12 -14 0 -18 C12 -14 10 -2 0 0Z";
const ALOE = "M-12 0 C-18 -26 -10 -52 0 -64 C10 -52 18 -26 12 0Z";

function Tree({ trunk = "#6B4F36", leaf = BIG, fills = [G.dark, G.mid], top = 44 }) {
  const ys = [108, 96, 84, 72, 60];
  return (
    <g>
      <path d={`M100 128 C100 100 102 80 100 ${top}`} stroke={trunk} strokeWidth="4" fill="none" strokeLinecap="round" />
      {ys.map((y, i) => (
        <g key={y}>
          <Leaf x={100} y={y} r={(i % 2 ? 1 : -1) * 52} s={1.05 - i * 0.04} fill={fills[i % 2]} d={leaf} />
        </g>
      ))}
      <Leaf x={100} y={top + 6} r={0} s={0.9} fill={fills[0]} d={leaf} />
    </g>
  );
}

const PLANTS = {
  monstera: () => (
    <g>
      {[[-62, 0.72], [62, 0.72], [-32, 0.98], [32, 0.98], [0, 1.1]].map(([r, s], i) => (
        <g key={i} transform={`translate(100 128) rotate(${r}) scale(${s})`}>
          <path d="M0 0 V-22" stroke={G.deep} strokeWidth="3" />
          <g transform="translate(0 -22)">
            <path d={HEART} fill={i % 2 ? G.mid : G.dark} />
            <path d="M0 0 V-56" stroke={G.deep} strokeWidth="1.5" opacity="0.5" />
            <path d="M-26 -22 L-12 -24 M-28 -38 L-12 -36 M26 -22 L12 -24 M28 -38 L12 -36" stroke="#fff" strokeOpacity="0.55" strokeWidth="3.4" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </g>
  ),
  snake: () => (
    <g>
      {[[-24, -18, 0.8], [24, 18, 0.8], [-11, -7, 1.05], [12, 8, 1.0], [0, 0, 1.2]].map(([dx, r, s], i) => (
        <g key={i} transform={`translate(${100 + dx} 130) rotate(${r}) scale(${s})`}>
          <path d="M-10 0 C-13 -40 -5 -78 0 -96 C5 -78 13 -40 10 0Z" fill={i % 2 ? G.mid : G.dark} stroke="#C9D36A" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M-9 -22 L9 -26 M-9 -44 L8 -48 M-7 -64 L6 -66" stroke={G.light} strokeOpacity="0.4" strokeWidth="2" />
        </g>
      ))}
    </g>
  ),
  pothos: () => (
    <g>
      <Vine p={[[96, 126], [60, 120], [44, 134], [46, 172]]} n={7} s={1.15} fills={[G.mid, "#7DB86B", G.light]} />
      <Vine p={[[104, 126], [140, 118], [158, 134], [154, 168]]} n={7} s={1.15} fills={["#7DB86B", G.mid, G.light]} />
      <Vine p={[[100, 126], [92, 100], [84, 80], [90, 58]]} n={5} s={1.2} fills={[G.mid, "#7DB86B"]} />
      <Vine p={[[100, 126], [108, 98], [118, 80], [112, 52]]} n={5} s={1.2} fills={["#7DB86B", G.mid]} />
    </g>
  ),
  fiddle: () => <Tree />,
  rubber: () => <Tree trunk="#5A3F2E" leaf={SLIM} fills={["#2A4A36", "#6A2E3A"]} top={36} />,
  lily: () => (
    <g>
      {[-58, -42, -26, -10, 10, 26, 42, 58].map((a, i) => (
        <Leaf key={a} x={100} y={128} r={a} s={0.95 + (i % 3) * 0.06} fill={i % 2 ? G.mid : G.dark} d="M0 0 C-12 -10 -14 -40 0 -64 C14 -40 12 -10 0 0Z" />
      ))}
      <path d="M100 128 C96 100 90 82 84 62 M102 128 C108 98 114 76 120 52" stroke={G.deep} strokeWidth="2.4" fill="none" />
      {[[84, 62, -12, 1], [120, 52, 10, 0.92]].map(([x, y, r, s]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <path d="M0 0 C-13 -6 -13 -30 0 -44 C13 -30 13 -6 0 0Z" fill="#FFFDF5" stroke="#E6E1D4" strokeWidth="1" />
          <ellipse cx="0" cy="-12" rx="2.2" ry="9" fill="#E9D27A" />
        </g>
      ))}
    </g>
  ),
  zz: () => (
    <g>
      <Vine p={[[100, 128], [96, 98], [70, 72], [56, 48]]} n={6} s={1.15} fills={[G.dark, G.mid]} spread={50} stem="#4A6B3A" />
      <Vine p={[[100, 128], [100, 92], [92, 64], [86, 36]]} n={6} s={1.15} fills={[G.mid, G.dark]} spread={50} stem="#4A6B3A" />
      <Vine p={[[100, 128], [104, 96], [130, 72], [144, 48]]} n={6} s={1.15} fills={[G.dark, G.mid]} spread={50} stem="#4A6B3A" />
      <Vine p={[[100, 128], [102, 92], [110, 62], [116, 34]]} n={6} s={1.15} fills={[G.mid, G.dark]} spread={50} stem="#4A6B3A" />
    </g>
  ),
  palm: () => (
    <g>
      {[
        [[100, 128], [90, 72], [58, 46], [36, 66]],
        [[100, 128], [110, 72], [142, 46], [164, 66]],
        [[100, 128], [92, 80], [74, 40], [62, 20]],
        [[100, 128], [108, 80], [126, 40], [138, 20]],
        [[100, 128], [100, 86], [100, 50], [100, 22]],
      ].map((p, i) => (
        <Frond key={i} p={p} w={11} dash="3.2 2.2" fill={i % 2 ? G.mid : G.dark} />
      ))}
    </g>
  ),
  jade: () => (
    <g>
      <Vine p={[[100, 128], [96, 110], [92, 92], [88, 74]]} n={5} s={1.05} fills={["#4C9A6A", "#5FB07F"]} stem="#7A5C3E" sw={4} spread={80} leaf={ROUND} />
      <Vine p={[[100, 128], [104, 108], [110, 90], [118, 70]]} n={5} s={1.05} fills={["#5FB07F", "#4C9A6A"]} stem="#7A5C3E" sw={4} spread={80} leaf={ROUND} />
      <Vine p={[[100, 128], [100, 108], [100, 86], [100, 60]]} n={6} s={1.05} fills={["#4C9A6A", "#5FB07F"]} stem="#7A5C3E" sw={4} spread={80} leaf={ROUND} />
    </g>
  ),
  cactus: () => (
    <g>
      <rect x="56" y="82" width="20" height="42" rx="10" fill="#4C8F5E" />
      <rect x="60" y="100" width="36" height="16" rx="8" fill="#4C8F5E" />
      <rect x="124" y="64" width="20" height="48" rx="10" fill="#4C8F5E" />
      <rect x="104" y="92" width="38" height="16" rx="8" fill="#4C8F5E" />
      <rect x="82" y="40" width="36" height="92" rx="18" fill="#5BA06E" />
      <path d="M100 48 V128 M91 52 V128 M109 52 V128" stroke="#3B7A4C" strokeWidth="1.5" opacity="0.6" />
      {[[91, 66], [109, 78], [91, 96], [109, 108], [66, 92], [134, 76], [66, 108], [134, 96]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" fill="#fff" opacity="0.85" />
      ))}
      <circle cx="100" cy="42" r="8" fill="#E56B8A" />
      <circle cx="100" cy="42" r="3.4" fill="#F6C453" />
    </g>
  ),
  aloe: () => (
    <g>
      {[-68, 68, -48, 48, -28, 28, -10, 10].map((a, i) => (
        <g key={a}>
          <Leaf x={100} y={128} r={a} s={0.78 + (8 - i) * 0.04} fill={i % 2 ? "#5BA77A" : "#4C9A6A"} d={ALOE} />
        </g>
      ))}
      {[[84, 96], [116, 92], [96, 70], [104, 100], [70, 108], [130, 106]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" fill="#fff" opacity="0.5" />
      ))}
    </g>
  ),
  bamboo: () => (
    <g>
      {[[88, 62], [100, 80], [113, 52]].map(([x, h]) => (
        <g key={x}>
          <rect x={x - 3.5} y={128 - h} width="7" height={h} rx="3" fill="#7DB36B" />
          {[0.2, 0.4, 0.6, 0.8].map((f) => (
            <rect key={f} x={x - 4} y={128 - h * f} width="8" height="2.6" rx="1.3" fill="#4F8A48" />
          ))}
          {[-55, -18, 22, 58].map((a) => (
            <Leaf key={a} x={x} y={128 - h + 2} r={a} s={0.72} fill={G.mid} d={BLADE} />
          ))}
        </g>
      ))}
    </g>
  ),
  fern: () => (
    <g>
      {[
        [[100, 128], [78, 92], [44, 84], [26, 112]],
        [[100, 128], [122, 92], [156, 84], [174, 112]],
        [[100, 128], [86, 78], [56, 52], [38, 62]],
        [[100, 128], [114, 78], [144, 52], [162, 62]],
        [[100, 128], [94, 86], [84, 52], [76, 30]],
        [[100, 128], [106, 86], [116, 52], [124, 30]],
      ].map((p, i) => (
        <Frond key={i} p={p} w={13} dash="2.6 1.8" fill={i % 2 ? "#4A8E66" : "#3F8059"} />
      ))}
    </g>
  ),
  rose: () => (
    <g>
      <Vine p={[[100, 128], [96, 100], [84, 80], [78, 58]]} n={4} s={0.95} fills={[G.dark, G.mid]} />
      <Vine p={[[100, 128], [102, 98], [110, 74], [124, 54]]} n={4} s={0.95} fills={[G.mid, G.dark]} />
      <Vine p={[[100, 128], [100, 100], [100, 78], [100, 44]]} n={4} s={0.95} fills={[G.dark, G.mid]} />
      {[[78, 54, 1.15], [124, 50, 1.05], [100, 38, 1.25]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <circle r="13" fill="#D9577A" />
          <circle r="9" fill="#E97C9A" />
          <path d="M-5 -2 C-2 -8 6 -6 5 0 C4 5 -4 6 -5 -2Z" fill="#C23E63" />
          <circle r="2.4" fill="#A62D50" />
        </g>
      ))}
    </g>
  ),
  tulsi: () => (
    <g>
      {Array.from({ length: 34 }).map((_, i) => {
        const a = i * 137.5 * RAD;
        const rr = Math.sqrt((i + 1) / 34) * 46;
        const x = 100 + Math.cos(a) * rr;
        const y = 98 + Math.sin(a) * rr * 0.75;
        return <ellipse key={i} cx={x} cy={Math.min(y, 124)} rx="11" ry="7" fill={["#3F8059", "#5FA374", "#2C5E3F", "#7DB86B"][i % 4]} transform={`rotate(${(i * 47) % 180} ${x} ${Math.min(y, 124)})`} />;
      })}
      {[[84, 56], [100, 46], [118, 58]].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x} ${y + 18} V${y}`} stroke={G.deep} strokeWidth="2" />
          {[0, 5, 10, 15].map((o) => (
            <circle key={o} cx={x + (o % 10 ? 3 : -3)} cy={y + o} r="2.8" fill="#9A7BC4" />
          ))}
        </g>
      ))}
    </g>
  ),
  bonsai: () => (
    <g>
      <path d="M100 128 C92 114 108 102 98 86 C94 78 96 70 100 64" stroke="#6B4F36" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M98 98 C84 94 72 86 64 80 M102 88 C116 84 128 80 136 72" stroke="#6B4F36" strokeWidth="4" fill="none" strokeLinecap="round" />
      {[[64, 72, 19, G.mid], [138, 64, 19, G.mid], [84, 68, 18, G.light], [118, 66, 18, G.light], [100, 52, 25, G.mid]].map(([x, y, r, f]) => (
        <circle key={x} cx={x} cy={y} r={r} fill={f} />
      ))}
      <circle cx="94" cy="46" r="8" fill="#fff" opacity="0.14" />
    </g>
  ),
  orchid: () => (
    <g>
      <ellipse cx="72" cy="120" rx="34" ry="9" fill={G.dark} transform="rotate(-12 72 120)" />
      <ellipse cx="130" cy="120" rx="34" ry="9" fill={G.mid} transform="rotate(12 130 120)" />
      <path d="M100 128 C96 82 104 50 134 40" stroke="#4A7A52" strokeWidth="3" fill="none" strokeLinecap="round" />
      {[[0.35, 1.1], [0.55, 1.2], [0.75, 1.15], [1, 1]].map(([t, s], i) => {
        const [x, y] = bez([[100, 128], [96, 82], [104, 50], [134, 40]], t);
        return <Flower key={i} x={x + (i % 2 ? 10 : -10)} y={y} r={s} petal={i % 2 ? "#F7D5E3" : "#F4C4D8"} />;
      })}
    </g>
  ),
  spider: () => (
    <g>
      {[
        [[100, 128], [94, 74], [56, 50], [34, 92]],
        [[100, 128], [106, 74], [144, 50], [166, 92]],
        [[100, 128], [92, 84], [66, 66], [52, 102]],
        [[100, 128], [108, 84], [134, 66], [148, 102]],
        [[100, 128], [96, 70], [78, 38], [60, 52]],
        [[100, 128], [104, 70], [122, 38], [140, 52]],
        [[100, 128], [100, 80], [100, 52], [100, 36]],
      ].map((p, i) => (
        <g key={i}>
          <path d={pathD(p)} fill="none" stroke="#6FAE58" strokeWidth="8" strokeLinecap="round" />
          <path d={pathD(p)} fill="none" stroke="#E8F2D0" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}
    </g>
  ),
};

const POT_FOR = { snake: "tall", zz: "tall", cactus: "round", aloe: "round", jade: "round", bonsai: "round", orchid: "round", bamboo: "tall", spider: "round" };

export function PlantScene({ art = "monstera", pot = "#C4704A" }) {
  const Foliage = PLANTS[art] || PLANTS.monstera;
  const Pot = POT_SHAPES[POT_FOR[art] || "classic"];
  return (
    <g>
      <ellipse cx="100" cy="184" rx="46" ry="5" fill="#000" opacity="0.08" />
      <Foliage />
      <Pot fill={pot} />
    </g>
  );
}

/* ---------- pots (product shots) ---------- */
function Sprig({ y = 112, s = 2 }) {
  return (
    <g>
      {[-34, 0, 34].map((r) => (
        <Leaf key={r} x={100} y={y} r={r} s={s} fill={r === 0 ? G.mid : G.dark} />
      ))}
    </g>
  );
}

const Shadow = () => <ellipse cx="100" cy="186" rx="52" ry="5" fill="#000" opacity="0.08" />;

const POTS = {
  classic: (c) => (
    <g>
      <Shadow />
      <Sprig y={112} />
      <g transform="translate(100 184) scale(1.28) translate(-100 -184)"><PotClassic fill={c} /></g>
    </g>
  ),
  round: (c) => (
    <g>
      <Shadow />
      <Sprig y={112} />
      <g transform="translate(100 184) scale(1.3) translate(-100 -184)"><PotRound fill={c} /></g>
    </g>
  ),
  tall: (c) => (
    <g>
      <Shadow />
      {[[-8, -16], [10, 14], [0, 0]].map(([dx, r], i) => (
        <g key={i} transform={`translate(${100 + dx} 110) rotate(${r}) scale(${i === 2 ? 0.7 : 0.55})`}>
          <path d="M-10 0 C-13 -40 -5 -78 0 -96 C5 -78 13 -40 10 0Z" fill={G.dark} stroke="#C9D36A" strokeWidth="2.4" />
        </g>
      ))}
      <g transform="translate(100 184) scale(1.32) translate(-100 -184)"><PotTall fill={c} /></g>
    </g>
  ),
  tray: (c) => (
    <g>
      <ellipse cx="100" cy="184" rx="60" ry="8" fill="#000" opacity="0.2" />
      <ellipse cx="100" cy="180" rx="60" ry="9" fill={c} />
      <ellipse cx="100" cy="177" rx="54" ry="6" fill="#fff" opacity="0.12" />
      <Sprig y={108} />
      <g transform="translate(100 176) scale(1.2) translate(-100 -184)"><PotRound fill={c} /></g>
    </g>
  ),
  selfwater: (c) => (
    <g>
      <Shadow />
      <Sprig y={106} />
      <g transform="translate(100 184) scale(1.26) translate(-100 -184)">
        <PotTall fill={c} />
        <rect x="88" y="146" width="24" height="30" rx="5" fill="#CFE8F0" />
        <rect x="88" y="158" width="24" height="18" rx="4" fill="#5AA9C4" />
      </g>
    </g>
  ),
  hanging: (c) => (
    <g>
      <path d="M100 14 L58 100 M100 14 L142 100 M100 14 L82 102 M100 14 L118 102" stroke="#D8B88A" strokeWidth="2" />
      <circle cx="100" cy="14" r="6" fill="none" stroke="#B9955F" strokeWidth="3" />
      {[[88, 40], [112, 40], [76, 66], [124, 66]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3.4" fill="#D8B88A" />
      ))}
      <Vine p={[[64, 100], [46, 106], [40, 130], [48, 160]]} n={5} s={1.1} fills={[G.mid, G.light]} />
      <Vine p={[[136, 100], [156, 108], [160, 134], [150, 164]]} n={5} s={1.1} fills={[G.light, G.mid]} />
      <Sprig y={98} s={1.5} />
      <path d="M56 100 H144 C144 142 124 168 100 168 C76 168 56 142 56 100Z" fill={c} />
      <rect x="52" y="94" width="96" height="12" rx="6" fill={c} />
      <rect x="52" y="94" width="96" height="12" rx="6" fill="#000" opacity="0.08" />
    </g>
  ),
  box: (c) => (
    <g>
      <Shadow />
      {[[60, 96, 20], [82, 90, 24], [108, 92, 24], [132, 98, 19], [96, 82, 20]].map(([x, y, r], i) => (
        <circle key={x} cx={x} cy={y} r={r} fill={[G.mid, G.light, G.dark][i % 3]} />
      ))}
      <rect x="42" y="104" width="116" height="74" rx="6" fill={c} />
      {[126, 148].map((y) => (
        <path key={y} d={`M42 ${y} H158`} stroke="#000" strokeOpacity="0.18" strokeWidth="2" />
      ))}
      <rect x="42" y="104" width="116" height="10" rx="4" fill="#000" opacity="0.12" />
      <path d="M52 178 V186 M148 178 V186" stroke={c} strokeWidth="8" strokeLinecap="round" />
    </g>
  ),
};

/* ---------- manure & soil ---------- */
const Label = ({ x, y, w, h, text, sub = "ORGANIC" }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill="#F7F3EA" />
    <path d={`M${x + w / 2} ${y + 26} C${x + w / 2 - 14} ${y + 18} ${x + w / 2 - 14} ${y + 6} ${x + w / 2} ${y + 3} C${x + w / 2 + 14} ${y + 6} ${x + w / 2 + 14} ${y + 18} ${x + w / 2} ${y + 26}Z`} fill={G.mid} />
    <path d={`M${x + w / 2} ${y + 26} V${y + 8}`} stroke="#F7F3EA" strokeWidth="1.6" />
    <text x={x + w / 2} y={y + 40} textAnchor="middle" fontSize="9" fontWeight="700" fill={G.deep} fontFamily="DM Sans, Arial, sans-serif">{text}</text>
    <text x={x + w / 2} y={y + 50} textAnchor="middle" fontSize="5.5" letterSpacing="1" fill="#627068" fontFamily="DM Sans, Arial, sans-serif">{sub}</text>
  </g>
);

const MANURE = {
  bag: (c, label) => (
    <g>
      <ellipse cx="100" cy="184" rx="54" ry="6" fill="#000" opacity="0.08" />
      <path d="M56 62 H144 L150 176 Q100 188 50 176 Z" fill={c} />
      <path d="M56 62 H144 L142 78 Q100 90 58 78 Z" fill="#000" opacity="0.18" />
      <path d="M62 66 L70 76 M80 68 L84 78 M100 69 V80 M120 68 L116 78 M138 66 L130 76" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" />
      <Label x={70} y={98} w={60} h={62} text={label} />
    </g>
  ),
  block: (c, label) => (
    <g>
      <ellipse cx="100" cy="184" rx="62" ry="6" fill="#000" opacity="0.08" />
      <polygon points="136,100 160,82 160,146 136,164" fill={c} />
      <polygon points="136,100 160,82 160,146 136,164" fill="#000" opacity="0.22" />
      <polygon points="52,100 76,82 160,82 136,100" fill={c} />
      <polygon points="52,100 76,82 160,82 136,100" fill="#fff" opacity="0.18" />
      <rect x="52" y="100" width="84" height="64" fill={c} />
      {Array.from({ length: 26 }).map((_, i) => (
        <circle key={i} cx={58 + ((i * 29) % 74)} cy={104 + ((i * 17) % 22)} r="1.6" fill="#fff" opacity="0.28" />
      ))}
      <rect x="52" y="126" width="84" height="26" fill="#F7F3EA" />
      <text x="94" y="143" textAnchor="middle" fontSize="11" fontWeight="700" fill={G.deep} fontFamily="DM Sans, Arial, sans-serif">{label}</text>
    </g>
  ),
  bottle: (c, label) => (
    <g>
      <ellipse cx="100" cy="186" rx="40" ry="5" fill="#000" opacity="0.08" />
      <rect x="74" y="84" width="52" height="98" rx="14" fill={c} />
      <rect x="88" y="62" width="24" height="28" rx="5" fill={c} />
      <rect x="86" y="48" width="28" height="18" rx="5" fill={G.deep} />
      <rect x="80" y="104" width="12" height="60" rx="6" fill="#fff" opacity="0.14" />
      <Label x={82} y={112} w={44} h={58} text={label} sub="LIQUID" />
    </g>
  ),
};

/* ---------- accessories ---------- */
const Trowel = ({ r, x = 100, y = 104, grip = "#6F8F7A", blade = "#B9BDB8", s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x="-8" y="-72" width="16" height="52" rx="8" fill={grip} />
    <rect x="-3" y="-24" width="6" height="16" fill="#9AA09B" />
    <path d="M-14 -10 H14 C14 24 6 50 0 62 C-6 50 -14 24 -14 -10Z" fill={blade} />
    <path d="M-5 -2 V42" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
  </g>
);

const Fork = ({ r, x = 100, y = 104, grip = "#6F8F7A", blade = "#B9BDB8", s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x="-8" y="-72" width="16" height="52" rx="8" fill={grip} />
    <rect x="-3" y="-24" width="6" height="14" fill="#9AA09B" />
    <rect x="-13" y="-12" width="26" height="8" rx="3" fill={blade} />
    {[-10, 0, 10].map((dx) => (
      <path key={dx} d={`M${dx - 2.5} -6 H${dx + 2.5} L${dx + 1} 46 H${dx - 1}Z`} fill={blade} />
    ))}
  </g>
);

const ACCESSORIES = {
  tools: (c) => (
    <g>
      <ellipse cx="100" cy="186" rx="60" ry="5" fill="#000" opacity="0.08" />
      <Fork r={0} x={52} y={98} grip={c} s={0.95} />
      <Trowel r={0} x={100} y={98} grip="#8A6A4A" s={1.05} />
      <Trowel r={0} x={148} y={98} grip={c} s={0.95} />
    </g>
  ),
  sprayer: (c) => (
    <g>
      <ellipse cx="100" cy="186" rx="40" ry="5" fill="#000" opacity="0.08" />
      <rect x="68" y="96" width="56" height="84" rx="16" fill={c} />
      <rect x="74" y="104" width="10" height="64" rx="5" fill="#fff" opacity="0.28" />
      <rect x="86" y="82" width="24" height="18" rx="4" fill="#8A6A2E" />
      <path d="M82 82 V60 C82 52 90 48 98 48 H130 C136 48 138 54 134 58 L112 66 V82Z" fill="#8A6A2E" />
      <path d="M118 74 Q130 76 128 92" stroke="#8A6A2E" strokeWidth="5" fill="none" strokeLinecap="round" />
      {[[146, 50], [154, 56], [148, 62], [158, 46], [156, 66]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.4" fill="#5AA9C4" opacity="0.7" />
      ))}
    </g>
  ),
  meter: (c) => (
    <g>
      <ellipse cx="100" cy="182" rx="50" ry="10" fill="#7A5A3A" />
      <ellipse cx="100" cy="178" rx="44" ry="7" fill="#5E4632" />
      <rect x="96" y="82" width="8" height="100" rx="3" fill="#B9BDB8" />
      <rect x="96" y="82" width="3" height="100" fill="#fff" opacity="0.45" />
      <circle cx="100" cy="56" r="38" fill={c} />
      <circle cx="100" cy="56" r="29" fill="#F7F3EA" />
      <path d="M76 66 A26 26 0 0 1 124 66" stroke="#D9D3C3" strokeWidth="6" fill="none" />
      <path d="M76 66 A26 26 0 0 1 90 36" stroke="#C4704A" strokeWidth="6" fill="none" />
      <path d="M90 36 A26 26 0 0 1 110 34" stroke="#E6C25A" strokeWidth="6" fill="none" />
      <path d="M110 34 A26 26 0 0 1 124 66" stroke="#4C9A6A" strokeWidth="6" fill="none" />
      <path d="M100 58 L112 40" stroke={G.deep} strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="58" r="4" fill={G.deep} />
    </g>
  ),
  seedkit: (c) => (
    <g>
      <ellipse cx="100" cy="184" rx="66" ry="6" fill="#000" opacity="0.08" />
      <rect x="36" y="112" width="128" height="62" rx="8" fill={c} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={44 + i * 40} y="120" width="32" height="46" rx="5" fill="#5E4632" />
          <path d={`M${60 + i * 40} 126 V102`} stroke={G.mid} strokeWidth="2.4" />
          <Leaf x={60 + i * 40} y={108} r={-45} s={0.8} fill={G.light} />
          <Leaf x={60 + i * 40} y={108} r={45} s={0.8} fill={G.mid} />
        </g>
      ))}
      <rect x="48" y="40" width="38" height="52" rx="4" fill="#F7F3EA" transform="rotate(-8 67 66)" />
      <rect x="54" y="52" width="26" height="16" rx="3" fill={G.light} transform="rotate(-8 67 66)" />
      <rect x="114" y="44" width="38" height="52" rx="4" fill="#F7F3EA" transform="rotate(7 133 70)" />
      <rect x="120" y="56" width="26" height="16" rx="3" fill="#E6A84F" transform="rotate(7 133 70)" />
    </g>
  ),
  can: (c) => (
    <g>
      <ellipse cx="96" cy="186" rx="50" ry="5" fill="#000" opacity="0.08" />
      <path d="M118 112 L172 66" stroke={c} strokeWidth="12" strokeLinecap="round" />
      <path d="M164 56 L184 76 L178 82 L158 62Z" fill={c} />
      <path d="M164 56 L184 76" stroke="#000" strokeOpacity="0.18" strokeWidth="3" />
      <path d="M70 70 C44 70 40 130 62 146" stroke={c} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M64 62 H120 L126 176 H58 Z" fill={c} />
      <path d="M64 62 H120 L121 80 H63Z" fill="#000" opacity="0.15" />
      <rect x="70" y="86" width="12" height="82" rx="6" fill="#fff" opacity="0.22" />
      <ellipse cx="92" cy="62" rx="28" ry="6" fill="#000" opacity="0.22" />
    </g>
  ),
  shears: (c) => (
    <g transform="rotate(-18 100 100)">
      <g transform="rotate(14 100 100)">
        <path d="M96 100 L96 36 C96 28 104 28 104 36 L104 100Z" fill="#C9CDCB" />
        <rect x="94" y="96" width="12" height="56" rx="6" fill={c} />
        <ellipse cx="100" cy="162" rx="14" ry="17" fill="none" stroke={c} strokeWidth="8" />
      </g>
      <g transform="rotate(-14 100 100)">
        <path d="M96 100 L96 44 C96 34 104 36 104 46 L104 100Z" fill="#9AA09B" />
        <rect x="94" y="96" width="12" height="56" rx="6" fill={c} />
        <ellipse cx="100" cy="162" rx="14" ry="17" fill="none" stroke={c} strokeWidth="8" />
      </g>
      <circle cx="100" cy="100" r="5" fill="#4A4F4B" />
    </g>
  ),
  gloves: (c) => {
    const Glove = ({ x, y, r, fill }) => (
      <g transform={`translate(${x} ${y}) rotate(${r})`}>
        <rect x="-24" y="38" width="48" height="20" rx="6" fill="#000" opacity="0.18" />
        <rect x="-22" y="0" width="44" height="46" rx="12" fill={fill} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={-22 + i * 11.5} y={-28 + (i === 1 || i === 2 ? -6 : 0)} width="10" height={34 + (i === 1 || i === 2 ? 6 : 0)} rx="5" fill={fill} />
        ))}
        <rect x="-36" y="10" width="16" height="30" rx="8" fill={fill} transform="rotate(28 -28 25)" />
        <rect x="-22" y="40" width="44" height="14" rx="5" fill="#F7F3EA" />
        <path d="M-14 6 V28 M0 6 V28 M14 6 V28" stroke="#fff" strokeOpacity="0.18" strokeWidth="2" />
      </g>
    );
    return (
      <g>
        <Glove x={78} y={84} r={-10} fill={c} />
        <Glove x={124} y={92} r={12} fill="#D9894F" />
      </g>
    );
  },
  stand: (c) => (
    <g>
      <ellipse cx="100" cy="188" rx="52" ry="5" fill="#000" opacity="0.08" />
      <path d="M72 102 L58 184 M128 102 L142 184 M100 108 V186" stroke={c} strokeWidth="7" strokeLinecap="round" />
      <path d="M62 150 H138" stroke={c} strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="100" cy="104" rx="46" ry="9" fill={c} />
      <ellipse cx="100" cy="101" rx="42" ry="6" fill="#fff" opacity="0.14" />
      <g transform="translate(100 102) scale(0.62) translate(-100 -182)">
        <Sprig y={112} s={2.2} />
        <PotClassic fill="#C4704A" />
      </g>
    </g>
  ),
  growlight: (c) => (
    <g>
      <ellipse cx="100" cy="186" rx="56" ry="5" fill="#000" opacity="0.08" />
      <polygon points="64,64 136,64 164,170 36,170" fill="#F6DE7A" opacity="0.35" />
      <rect x="48" y="176" width="104" height="8" rx="4" fill={c} />
      <path d="M52 176 V40 C52 24 64 20 80 20 H112" stroke={c} strokeWidth="7" fill="none" strokeLinecap="round" />
      <rect x="64" y="50" width="86" height="14" rx="7" fill="#3B3F4A" />
      <rect x="70" y="60" width="74" height="5" rx="2.5" fill="#FFF3B0" />
      <g transform="translate(100 176) scale(0.5) translate(-100 -184)">
        <PlantScene art="snake" pot="#C4704A" />
      </g>
    </g>
  ),
};

const FALLBACK = { Plants: "monstera", Pots: "classic", "Manure & Soil": "bag", Accessories: "tools" };
const MANURE_KEYS = ["bag", "block", "bottle"];
const POT_KEYS = Object.keys(POTS);
const ACC_KEYS = Object.keys(ACCESSORIES);

export default function ProductArt({ product, className = "" }) {
  const [attempt, setAttempt] = useState(0); // which photo file name we are trying

  const sources = product.image
    ? [product.image]
    : EXTENSIONS.map((ext) => `/images/${slugify(product.name)}.${ext}`);

  if (attempt < sources.length) {
    return (
      <img
        className={`art art-img ${className}`}
        src={sources[attempt]}
        alt={product.name}
        loading="lazy"
        onError={() => setAttempt((a) => a + 1)}
      />
    );
  }

  const { category, color = "#DCE5D2", accent = "#C4704A", name } = product;
  const art = product.art || FALLBACK[category];
  const label = product.label || name.split(" ")[0].toUpperCase();

  let scene = null;
  if (category === "Plants") scene = <PlantScene art={art} pot={accent} />;
  else if (category === "Pots") scene = (POTS[POT_KEYS.includes(art) ? art : "classic"])(accent);
  else if (category === "Manure & Soil") scene = MANURE[MANURE_KEYS.includes(art) ? art : "bag"](accent, label);
  else scene = ACCESSORIES[ACC_KEYS.includes(art) ? art : "tools"](accent);

  return (
    <svg className={`art ${className}`} viewBox="0 0 200 200" role="img" aria-label={name}>
      <rect width="200" height="200" fill={color} />
      <circle cx="100" cy="108" r="76" fill="#fff" opacity="0.45" />
      {scene}
    </svg>
  );
}
