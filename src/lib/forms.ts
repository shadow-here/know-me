// The symbol: one set of dots that rearranges into different pictures.
// Every form lives in a 400 x 400 space and has the same number of dots,
// so any form can turn into any other.

export type Dot = { x: number; y: number; z: number; r: number };
export const FORM_NAMES = [
  'graph', 'shield', 'trophy', 'bean', 'bulb', 'house', 'tower', 'heart', 'coin', 'hive', 'nib', 'cup', 'bridge', 'envelope',
] as const;
export type FormName = (typeof FORM_NAMES)[number];

const PITCH = 14.5;

/** Fill a shape with a hexagonal grid of dots, lit from the top left. */
function fill(inside: (x: number, y: number) => boolean): Dot[] {
  const dots: Dot[] = [];
  const rowH = PITCH * 0.866;
  // Counted out from the centre, so symmetrical shapes stay symmetrical.
  for (let j = -15; j <= 15; j++) {
    const y = 200 + j * rowH;
    for (let i = -13; i <= 13; i++) {
      const x = 200 + (i + (j % 2 ? 0.5 : 0)) * PITCH;
      if (!inside(x, y)) continue;
      const light = ((x - 200) * 0.55 + (y - 200) * 0.45) / 150; // -1 lit, 1 shaded
      const r = 5.4 + 1.9 * Math.max(-1, Math.min(1, light));
      dots.push({ x, y, z: 0, r });
    }
  }
  return dots;
}

const shield = () =>
  fill((x, y) => {
    const dx = Math.abs(x - 200);
    const top = 62 + 26 * Math.sin((Math.PI * dx) / 260);
    const half = y < 175 ? 128 : 128 * Math.sqrt(Math.max(0, 1 - ((y - 175) / 185) ** 1.7));
    if (y < top || dx > half || half < 20) return false;
    const hole = Math.hypot(x - 200, y - 162) < 31;
    const slot = y >= 162 && y < 252 && dx < 12;
    return !hole && !slot;
  });

const trophy = () =>
  fill((x, y) => {
    const dx = Math.abs(x - 200);
    const cup = y > 52 && y < 224 && dx < 88 * Math.sqrt(Math.max(0, 1 - ((y - 52) / 172) ** 2.6));
    const d = Math.hypot(dx - 92, (y - 112) * 0.95);
    const handle = dx > 84 && d > 31 && d < 56;
    const stem = y >= 210 && y < 292 && dx < 15;
    const foot = (y >= 288 && y < 316 && dx < 52) || (y >= 316 && y < 350 && dx < 84);
    return cup || handle || stem || foot;
  });

const bean = () =>
  fill((x, y) => {
    const a = -0.66;
    const u = (x - 200) * Math.cos(a) - (y - 200) * Math.sin(a);
    const v = (x - 200) * Math.sin(a) + (y - 200) * Math.cos(a);
    const body = (u / 168) ** 2 + (v / 116) ** 2 < 1;
    const crease = Math.abs(v - 26 * Math.sin((u / 168) * Math.PI)) < 10.5;
    return body && !crease;
  });

/** Distance from a point to a line drawn through the given corners. */
function toLine(x: number, y: number, pts: [number, number][]) {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1]!, [bx, by] = pts[i]!;
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    best = Math.min(best, Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t));
  }
  return best;
}

const bulb = () =>
  fill((x, y) => {
    const dx = Math.abs(x - 200);
    const glass = Math.hypot(dx, y - 152) < 108 || (y > 215 && y < 276 && dx < 84 - (y - 215) * 0.5);
    const wire = (dx < 8 && y > 176 && y < 276) || (Math.hypot(dx, y - 152) > 17 && Math.hypot(dx, y - 152) < 31);
    const base = (y > 288 && y < 316 && dx < 48) || (y > 325 && y < 341 && dx < 48) || (y > 341 && y < 366 && dx < 24);
    return (glass && !wire) || base;
  });

const house = () =>
  fill((x, y) => {
    const dx = Math.abs(x - 200);
    const roof = y > 62 && y < 188 && dx < (y - 58) * 1.24;
    const chimney = x > 262 && x < 296 && y > 80 && y < 160;
    const walls = y > 200 && y < 342 && dx < 112;
    const door = dx < 25 && y > 252;
    return roof || chimney || (walls && !door);
  });

const tower = () =>
  fill((x, y) => {
    // Windows are two dots wide and two rows high, so they line up with the grid.
    const near = (a: number[], v: number, by: number) => a.some((n) => Math.abs(v - n) < by);
    const row = (n: number) => 200 + n * PITCH * 0.866;
    const tall = x > 82 && x < 222 && y > 58 && y < 350;
    const tallWindow = near([126, 180], x, 14.4) && near([-7.5, -3.5, 0.5, 4.5, 8.5].map(row), y, 11);
    const low = x > 238 && x < 330 && y > 170 && y < 350;
    const lowWindow = near([284], x, 14.4) && near([0.5, 4.5, 8.5].map(row), y, 11);
    return (tall && !tallWindow) || (low && !lowWindow);
  });

const heart = () =>
  fill((x, y) => {
    const X = (x - 200) / 128, Y = (212 - y) / 128;
    const body = (X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 < 0;
    const pulse = toLine(x, y, [[20, 206], [146, 206], [174, 140], [208, 262], [232, 206], [380, 206]]) < 8.5;
    return body && !pulse;
  });

const coin = () =>
  fill((x, y) => {
    const d = Math.hypot(x - 200, y - 200);
    const bars = toLine(x, y, [[152, 137], [252, 137]]) < 7 || toLine(x, y, [[152, 175], [252, 175]]) < 7;
    const bowl = x > 186 && Math.abs(Math.hypot(x - 186, y - 175) - 38) < 8;
    const leg = toLine(x, y, [[152, 212], [186, 212]]) < 7 || toLine(x, y, [[172, 212], [232, 276]]) < 9;
    return d < 158 && !(d > 124 && d < 137) && !bars && !bowl && !leg;
  });

const hive = () =>
  fill((x, y) => {
    const hex = (cx: number, cy: number) => {
      const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
      return Math.max(dx, dx * 0.5 + dy * 0.866);
    };
    const around = [[-104, 0], [104, 0], [-52, -90], [52, -90], [-52, 90], [52, 90]];
    const middle = hex(200, 200);
    return middle < 15 || around.some(([a, b]) => hex(200 + a!, 200 + b!) < 40);
  });

const nib = () =>
  fill((x, y) => {
    // Tilted 30 degrees, which is a line of the grid, so the slit is one clean row.
    const along = (x - 200) * -0.5 + (y - 200) * 0.866;
    const across = Math.abs((x - 200) * 0.866 + (y - 200) * 0.5);
    const collar = along > -172 && along < -104 && across < 46;
    const t = (along + 92) / 270;
    const half = t < 0.3 ? 56 + 120 * t : 92 * (1 - ((t - 0.3) / 0.7) ** 0.8) + 5;
    const blade = t > 0 && t < 1 && across < half;
    const slit = (across < 6 && along > 0) || Math.hypot(across, along + 2) < 19;
    return collar || (blade && !slit);
  });

const cup = () =>
  fill((x, y) => {
    const dx = Math.abs(x - 184);
    const bowl = y > 150 && y < 306 && dx < 100 * (1 - Math.max(0, (y - 226) / 130) ** 2.2);
    const ring = Math.hypot(x - 284, (y - 208) * 0.95);
    const handle = x > 276 && ring > 24 && ring < 50;
    const saucer = y > 318 && y < 344 && dx < 140;
    const steam = [0, 64].some((n) => toLine(x, y, [[150 + n, 132], [138 + n, 110], [162 + n, 82], [150 + n, 56]]) < 9);
    return bowl || handle || saucer || steam;
  });

const bridge = () =>
  fill((x, y) => {
    const dx = Math.abs(x - 200);
    const row = (n: number) => 200 + n * PITCH * 0.866;
    const road = y > row(3.5) && y < row(6.5);
    const pillar = dx > 86 && dx < 116 && y > 76 && y < 330;
    // The cable hangs between the pillars, then runs down to each end of the road.
    const cable = dx < 101 ? 88 + 128 * (1 - (dx / 101) ** 2) : 88 + 1.42 * (dx - 101);
    const rope = Math.abs(y - cable) < 10 && y < row(4);
    const hanger = y > cable && y < row(4) && dx < 180 && Math.abs((dx + 21.75) % 43.5 - 21.75) < 5;
    return dx < 176 && (road || pillar || rope || hanger);
  });

const envelope = () =>
  fill((x, y) => {
    const body = Math.abs(x - 200) < 154 && y > 96 && y < 306;
    const flap = toLine(x, y, [[40, 92], [200, 222], [360, 92]]) < 10;
    return body && !flap;
  });

/** A network in 3D: eleven people, projects or ideas, and the links between them. */
function graph(): Dot[] {
  const nodes: [number, number, number, number][] = [
    [0, -6, 0, 37],
    [-118, -74, 30, 23],
    [-34, -140, -50, 17],
    [92, -112, 46, 27],
    [148, -8, -34, 16],
    [104, 92, 52, 24],
    [6, 142, -40, 20],
    [-98, 104, 44, 28],
    [-152, 18, -56, 14],
    [52, 18, -120, 13],
    [-46, 30, 118, 15],
  ];
  const links = [
    [0, 1], [0, 3], [0, 5], [0, 7], [0, 9], [0, 10], [1, 2], [2, 3], [3, 4],
    [4, 5], [5, 6], [6, 7], [7, 8], [8, 1], [9, 4], [10, 7], [2, 0], [6, 0],
  ];
  const dots: Dot[] = nodes.map(([x, y, z, r]) => ({ x: 200 + x, y: 200 + y, z, r }));
  for (const [a, b] of links) {
    const A = nodes[a!]!, B = nodes[b!]!;
    const len = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const from = (A[3] + 7) / len, to = 1 - (B[3] + 7) / len;
    const n = Math.max(2, Math.round(((to - from) * len) / 10.5));
    for (let i = 0; i <= n; i++) {
      const t = from + ((to - from) * i) / n;
      dots.push({
        x: 200 + A[0] + (B[0] - A[0]) * t,
        y: 200 + A[1] + (B[1] - A[1]) * t,
        z: A[2] + (B[2] - A[2]) * t,
        r: 2.7,
      });
    }
  }
  return dots;
}

/** Give every form the same count (spare dots hide under others) and a matching order. */
function build(): Record<FormName, Dot[]> {
  const raw: Record<FormName, Dot[]> = {
    graph: graph(), shield: shield(), trophy: trophy(), bean: bean(), bulb: bulb(), house: house(),
    tower: tower(), heart: heart(), coin: coin(), hive: hive(), nib: nib(), cup: cup(), bridge: bridge(), envelope: envelope(),
  };
  const count = Math.max(...Object.values(raw).map((d) => d.length));
  const even = (dots: Dot[]) => {
    // Sort in rows so neighbouring dots travel together.
    const sorted = [...dots].sort((a, b) => Math.round(a.y / 24) - Math.round(b.y / 24) || a.x - b.x);
    return Array.from({ length: count }, (_, i) => sorted[Math.floor((i * sorted.length) / count)]!);
  };
  return Object.fromEntries(FORM_NAMES.map((name) => [name, even(raw[name])])) as Record<FormName, Dot[]>;
}

export const FORMS = build();

/** Turn the network around its vertical axis. Flat forms stay flat. */
export function project(d: Dot, angle: number): Dot {
  if (!angle) return d;
  const x = d.x - 200;
  const c = Math.cos(angle), s = Math.sin(angle);
  const z = d.z * c - x * s;
  const scale = 620 / (620 - z);
  return { x: 200 + (x * c + d.z * s) * scale, y: 200 + (d.y - 200) * scale, z, r: d.r * scale };
}
