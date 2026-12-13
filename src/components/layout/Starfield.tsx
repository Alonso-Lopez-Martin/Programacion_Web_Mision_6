// Fondo de estrellas generado de forma determinista (mismo resultado en servidor y cliente,
// así no hay incoherencias de hidratación) con posiciones, tamaños y brillos irregulares,
// para que parezca un cielo real y no una cuadrícula.
const WIDTH = 1600;
const HEIGHT = 900;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Star {
  x: number;
  y: number;
  r: number;
  o: number;
  c: string;
  bright: boolean;
  twinkle: boolean;
  delay: number;
}

const STARS: Star[] = (() => {
  const rand = mulberry32(20261213);
  const palette = [
    'var(--color-starlight)',
    'var(--color-starlight)',
    'var(--color-starlight)',
    'var(--color-brand)',
    'var(--color-amber-orbit)',
  ];
  const out: Star[] = [];
  for (let i = 0; i < 460; i++) {
    const bright = rand() > 0.9;
    out.push({
      x: Math.round(rand() * WIDTH),
      y: Math.round(rand() * HEIGHT),
      r: bright ? 1.2 + rand() * 1.3 : 0.35 + rand() * 0.85,
      o: bright ? 0.9 + rand() * 0.1 : 0.2 + rand() * 0.6,
      c: palette[Math.floor(rand() * palette.length)],
      bright,
      twinkle: rand() > 0.72,
      delay: Math.round(rand() * 6000),
    });
  }
  return out;
})();

export function Starfield() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-surface">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-nebula),transparent_55%)] opacity-40" />
      <div className="absolute -left-40 top-1/4 size-96 rounded-full bg-brand/5 blur-3xl" />
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        {STARS.map((s, i) => (
          <g key={i} className={s.twinkle ? 'animate-twinkle' : undefined} style={s.twinkle ? { animationDelay: `${s.delay}ms` } : undefined}>
            {s.bright && <circle cx={s.x} cy={s.y} r={s.r * 2.6} fill={s.c} opacity={0.18} />}
            <circle cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity={s.o} />
          </g>
        ))}
      </svg>
    </div>
  );
}
