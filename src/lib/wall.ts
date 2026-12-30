// The rules of the wall breaker: a ball, a bar, and a wall made from a picture's dots.
// Nothing here draws or touches the page, so the rules can be tested on their own.

export type Spot = { x: number; y: number; r: number };
export type Brick = Spot & { home: Spot; worn: number; hits: number; gone: number };
export type State = 'ready' | 'moving' | 'won' | 'lost';

/** The field is never smaller than this. Wider or taller screens get more room. */
export const FIELD = { w: 400, h: 560 };
export const BALL = 8;
export const BAR = { h: 12, up: 68 };
const BIG = 12; // dots larger than this are the network's own points
const FEW = 10; // the last few small dots fall by themselves
const LONG = 14; // after this many seconds without a hit, the nearest dot comes loose

/** The three walls. Each has its own colours on the page and its own way of moving. */
export const WALLS = [
  { form: 'graph', mood: 'work', stretch: 3, reach: 32 },
  { form: 'shield', mood: 'security', stretch: 1.5, reach: 44 },
  { form: 'bean', mood: 'personal', stretch: 1.5, reach: 44 },
] as const;

/** Where a flat picture's dots are after this many seconds: the shield guards from side to side, the bean rocks. */
export function sway(form: 'shield' | 'bean', dots: Spot[], time: number): Spot[] {
  if (form === 'shield') return dots.map((d) => ({ ...d, x: d.x + 16 * Math.sin(time * 0.8) }));
  const a = 0.13 * Math.sin(time * 0.9), cos = Math.cos(a), sin = Math.sin(a);
  return dots.map((d) => ({ ...d, x: 200 + (d.x - 200) * cos - (d.y - 200) * sin, y: 200 + (d.x - 200) * sin + (d.y - 200) * cos }));
}

export class Wall {
  w = FIELD.w;
  h = FIELD.h;
  bricks: Brick[];
  ball = { x: 0, y: 0, vx: 0, vy: 0 };
  bar = FIELD.w / 2;
  balls = 3;
  time = 0;
  state: State = 'ready';
  #wide = 1;
  #quiet = 0; // seconds since the ball last hit the wall

  /** stretch: how much wider than drawn the wall may become on a wide field. reach: one hit clears the small dots this close. */
  constructor(dots: Spot[], w: number, h: number, private kind: { stretch: number; reach: number }) {
    this.bricks = dots.map((d) => ({ ...d, home: d, worn: 1, hits: d.r > 30 ? 3 : d.r > 18 ? 2 : 1, gone: 0 }));
    this.fit(w, h);
  }

  /** Lay everything out for a field of this size. Also used when the window changes size. */
  fit(w: number, h: number) {
    const before = this.w;
    this.w = w;
    this.h = h;
    this.#wide = Math.max(0.94, Math.min(this.kind.stretch, (w - 48) / 368));
    this.lay();
    this.ball.x *= w / before;
    this.move((this.bar * w) / before);
  }

  /** Put the wall in place. New spots, in the same order, turn it a little. */
  lay(spots?: Spot[]) {
    this.bricks.forEach((b, i) => {
      if (b.gone) return;
      b.home = spots?.[i] ?? b.home;
      b.x = this.w / 2 + (b.home.x - 204) * this.#wide;
      b.y = 44 + (b.home.y - 43) * 0.95;
      b.r = b.home.r * b.worn;
    });
  }

  get left() {
    return this.bricks.filter((b) => !b.gone);
  }

  get speed() {
    return Math.min(480, 350 + this.time * 2.5) * (this.w > 600 ? 1.25 : 1);
  }

  /** The bar is a little longer on a wide field. */
  get length() {
    return Math.max(92, Math.min(132, this.w * 0.18));
  }

  move(x: number) {
    this.bar = Math.max(this.length / 2, Math.min(this.w - this.length / 2, x));
    if (this.state === 'ready') this.#rest();
  }

  launch() {
    if (this.state !== 'ready') return;
    this.state = 'moving';
    this.#quiet = 0;
    this.#aim((this.bar > this.w / 2 ? -1 : 1) * 0.35);
  }

  /** Move time on. Small steps, so the ball can't jump through a dot. */
  step(seconds: number) {
    if (this.state !== 'moving') return;
    const steps = Math.max(1, Math.ceil((this.speed * seconds) / 4));
    for (let i = 0; i < steps && this.state === 'moving'; i++) this.#tick(seconds / steps);
  }

  #rest() {
    Object.assign(this.ball, { x: this.bar, y: this.h - BAR.up - BALL, vx: 0, vy: 0 });
  }

  /** Send the ball upwards at this angle from straight up. */
  #aim(angle: number) {
    this.ball.vx = Math.sin(angle) * this.speed;
    this.ball.vy = -Math.cos(angle) * this.speed;
  }

  #tick(dt: number) {
    const { ball } = this;
    this.time += dt;
    this.#quiet += dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    if (ball.x < BALL) (ball.x = BALL), (ball.vx = Math.abs(ball.vx));
    if (ball.x > this.w - BALL) (ball.x = this.w - BALL), (ball.vx = -Math.abs(ball.vx));
    if (ball.y < BALL) (ball.y = BALL), (ball.vy = Math.abs(ball.vy));

    const top = this.h - BAR.up;
    if (ball.vy > 0 && ball.y > top - BALL && ball.y < top + BAR.h && Math.abs(ball.x - this.bar) < this.length / 2 + BALL) {
      ball.y = top - BALL;
      this.#return();
    }
    if (ball.y > this.h + BALL * 2) {
      this.balls--;
      this.state = this.balls ? 'ready' : 'lost';
      if (this.balls) this.#rest();
      return;
    }
    if (this.#quiet > LONG) this.#clear(this.#nearest());
    else this.#hit();
  }

  #nearest() {
    const { x, y } = this.ball;
    return this.left.reduce((a, b) => (Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a));
  }

  /** Off the bar: the further from its middle, the sharper the angle. */
  #return() {
    const { ball } = this;
    const near = this.#quiet > 6 && this.#nearest();
    // After a long quiet spell the ball heads for the nearest dot, so nobody hunts for the last one.
    if (near) return this.#aim(Math.max(-1.1, Math.min(1.1, Math.atan2(near.x - ball.x, ball.y - near.y))));
    const off = Math.max(-1, Math.min(1, (ball.x - this.bar) / (this.length / 2)));
    this.#aim((Math.abs(off) < 0.06 ? 0.06 * (ball.vx < 0 ? -1 : 1) : off) * 1.05);
  }

  #hit() {
    const { ball } = this;
    const struck = this.bricks.find((b) => !b.gone && Math.hypot(b.x - ball.x, b.y - ball.y) < b.r + BALL);
    if (!struck) return;
    this.#quiet = 0;

    const d = Math.hypot(ball.x - struck.x, ball.y - struck.y) || 1;
    const nx = (ball.x - struck.x) / d, ny = (ball.y - struck.y) / d;
    ball.x = struck.x + nx * (struck.r + BALL);
    ball.y = struck.y + ny * (struck.r + BALL);
    const into = ball.vx * nx + ball.vy * ny;
    if (into < 0) (ball.vx -= 2 * into * nx), (ball.vy -= 2 * into * ny);
    // Never let the ball run almost flat: it would take too long to come back.
    const { speed } = this;
    const up = Math.sign(ball.vy || 1) * Math.max(Math.abs(ball.vy) / Math.hypot(ball.vx, ball.vy), 0.36);
    ball.vy = up * speed;
    ball.vx = Math.sign(ball.vx || 1) * Math.sqrt(1 - up * up) * speed;

    if (--struck.hits > 0) {
      struck.worn *= 0.72;
      struck.r *= 0.72;
      return;
    }
    this.#clear(struck);
  }

  /** Take this dot out of the wall, and the small ones around it. */
  #clear(struck: Brick) {
    this.#quiet = 0;
    const reach = struck.r > BIG ? struck.r + 16 : this.kind.reach;
    for (const b of this.bricks)
      if (b === struck || (!b.gone && b.r <= BIG && Math.hypot((b.x - struck.x) / this.#wide, b.y - struck.y) < reach)) b.gone = this.time;

    const { left } = this;
    if (left.length <= FEW && left.every((b) => b.r <= BIG)) {
      for (const b of left) b.gone = this.time;
      this.state = 'won';
    }
  }
}
