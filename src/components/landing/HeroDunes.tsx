/**
 * Black sand dunes for the landing hero, drawn in SVG (no image bytes, crisp at any size).
 * Each dune is a lit body + a darker lee face under a sharp crest, with a faint highlight
 * along the crest and a fine sand grain. The top of the box is transparent, so whatever is
 * behind (the grey hero, the product shot) shows above the crests.
 */

const W = 1600;
const H = 520;

interface Dune {
  /** crest line, from x=0 to x=W */
  crest: string;
  /** start point of the crest */
  start: [number, number];
  /** lee (shadow) face: returns from x=W back to x=0 below the crest */
  lee: string;
  lit: [string, string, string];
}

const DUNES: Dune[] = [
  {
    start: [0, 250],
    crest: "C 320 235 620 200 900 160 C 1120 130 1360 95 1600 80",
    lee: "L1600 150 C 1320 190 1020 240 720 280 C 460 315 220 320 0 330 Z",
    lit: ["#5a5a5a", "#161616", "#030303"],
  },
  {
    start: [0, 340],
    crest: "C 200 310 420 290 640 300 C 860 312 1080 340 1600 305",
    lee: "L1600 345 C 1180 380 900 360 640 350 C 420 340 220 370 0 395 Z",
    lit: ["#3e3e3e", "#0e0e0e", "#020202"],
  },
  {
    start: [0, 420],
    crest: "C 300 395 600 432 900 412 C 1150 396 1400 425 1600 405",
    lee: "L1600 440 C 1380 460 1150 435 900 450 C 600 468 300 440 0 462 Z",
    lit: ["#2a2a2a", "#080808", "#000000"],
  },
];

const body = (d: Dune) =>
  `M${d.start[0]} ${d.start[1]} ${d.crest} L${W} ${H} L0 ${H} Z`;
const ridge = (d: Dune) => `M${d.start[0]} ${d.start[1]} ${d.crest}`;
const leeFace = (d: Dune) => `M${d.start[0]} ${d.start[1]} ${d.crest} ${d.lee}`;

export function HeroDunes({ className }: { className?: string }) {
  return (
    <div aria-hidden className={className}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-0 size-full"
      >
        <defs>
          {DUNES.map((d, i) => (
            <linearGradient
              key={i}
              id={`rx-dune-${i}`}
              x1="0.75"
              y1="0"
              x2="0.35"
              y2="1"
            >
              <stop offset="0" stopColor={d.lit[0]} />
              <stop offset="0.35" stopColor={d.lit[1]} />
              <stop offset="1" stopColor={d.lit[2]} />
            </linearGradient>
          ))}
          <linearGradient id="rx-lee" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0.15" />
            <stop offset="1" stopColor="#000" stopOpacity="0.85" />
          </linearGradient>
          {/* fine sand grain, clipped to the dunes */}
          <filter id="rx-sand" x="0" y="0" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              seed="3"
              result="g"
            />
            <feColorMatrix
              in="g"
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 -0.02"
              result="grain"
            />
            <feComposite
              in="grain"
              in2="SourceGraphic"
              operator="in"
              result="grainIn"
            />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="grainIn" />
            </feMerge>
          </filter>
          <filter
            id="rx-crest-blur"
            x="-2%"
            y="-20%"
            width="104%"
            height="140%"
          >
            <feGaussianBlur stdDeviation="1.6" />
          </filter>
        </defs>
        <g filter="url(#rx-sand)">
          {DUNES.map((d, i) => (
            <g key={i}>
              <path d={body(d)} fill={`url(#rx-dune-${i})`} />
              <path d={leeFace(d)} fill="url(#rx-lee)" />
            </g>
          ))}
        </g>
        {DUNES.map((d, i) => (
          <path
            key={i}
            d={ridge(d)}
            fill="none"
            stroke="#d9d9d9"
            strokeOpacity={0.35 - i * 0.08}
            strokeWidth="1.6"
            filter="url(#rx-crest-blur)"
          />
        ))}
      </svg>
      {/* floor fade on the box, not in the art: "slice" crops the svg's bottom on wide screens */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-[#0b0b0c]" />
    </div>
  );
}
