// The wall breaker on the home page. This file is loaded only when someone presses Play.
// The network is the first wall. Every dot knocked out of it helps to build the shield behind, which
// is the next wall. The shield builds the coffee bean, and the bean builds the trophy. When the game
// ends, all the dots travel back into the turning network.
import type { Dot } from '../lib/forms';
import { Wall, WALLS, sway, BALL, BAR, FIELD, type Spot } from '../lib/wall';

type Start = {
  aside: HTMLElement;
  picture: HTMLCanvasElement;
  play: HTMLButtonElement;
  dots: (form: 'graph' | 'shield' | 'bean' | 'trophy') => Dot[]; // a picture's dots
  turn: (dot: Dot, angle: number) => Dot; // a dot of the network, turned this far
  turned: (time: number) => number; // how far the network on the page has turned
  tint: () => void; // gives the page the colours of the current wall
};
type Piece = Spot & { from: Spot; since: number; to: number };

const BEST = 'walls-best';
const best = () => { try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; } };
const keep = (s: number) => { try { localStorage.setItem(BEST, String(s)); } catch { /* private window */ } };
const clockTime = (n: number) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
const ease = (t: number) => { const n = Math.max(0, Math.min(1, t)); return n * n * (3 - 2 * n); };
const mix = (a: Spot, b: Spot, p: number): Spot => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, r: a.r + (b.r - a.r) * p });

const FAINT = 0.17; // the next picture while it is being built, so the ball stays easy to see
const REST = 0.35; // how far the wall is turned when it stands still

let kept = { level: 0, spent: 0 }; // after a loss, the next try starts from the same wall

export function start({ aside, picture, play, dots, turn, turned, tint }: Start) {
  if (aside.classList.contains('playing')) return; // a second click while the first was loading
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(pointer: coarse)').matches;
  const wide = matchMedia('(min-width: 900px)');
  const from = picture.getBoundingClientRect();
  const net = dots('graph');
  const at = (angle: number) => net.map((d) => turn(d, angle));
  const now = at(turned(performance.now()));
  aside.querySelectorAll('.result, .game').forEach((el) => el.remove());
  aside.classList.remove('scored', 'leaving');

  const game = document.createElement('div');
  game.className = 'game';
  game.innerHTML = `
    <canvas tabindex="0" role="application" aria-label="Wall breaker. Left and right arrow keys move the bar, Space starts the ball, Escape stops the game."></canvas>
    <div class="word"><p role="status"></p><small></small><div class="go"></div></div>
    <div class="score"><span></span><span></span><span></span><button type="button">Stop</button></div>`;
  const canvas = game.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const [ballsLeft, clock, step] = game.querySelectorAll<HTMLElement>('.score span');
  const word = game.querySelector<HTMLElement>('.word')!;

  if (!wide.matches) scrollTo({ top: 0, behavior: 'instant' });
  aside.append(game);
  aside.classList.add('playing');

  let { level, spent } = kept;
  // A picture fills from its foot upwards.
  const upwards = (form: 'shield' | 'bean' | 'trophy') =>
    [...dots(form)].sort((a, b) => Math.round((b.y - a.y) / 8) || Math.abs(a.x - 200) - Math.abs(b.x - 200));
  const pictures = [net, upwards('shield'), upwards('bean'), upwards('trophy')];
  /** Where a wall's dots are after this many seconds. */
  const spots = (time: number) => {
    const { form } = WALLS[level]!;
    return form === 'graph' ? at(REST + 0.2 * Math.sin(time * 0.55)) : sway(form, pictures[level]!, time);
  };
  let wall = new Wall(spots(0), FIELD.w, FIELD.h, WALLS[level]!);
  let slots = pictures[level + 1]!;
  let pieces: Piece[] = [];
  let counted = new Set<number>();
  let before: Spot[] | undefined; // where the dots were at the end of the wall before
  let place = { k: 1, x: 0, y: 0 }; // where the next picture stands in the field
  let sized = '';
  let shift = 0; // pixels of empty space on each side, when the screen is very wide
  let scale = 1; // pixels on the page for each unit of the field
  let paused = false;
  let ended = 0;
  let home = 0; // when the dots set off back to the network
  let way: { spot: Spot; to: number }[] = [];
  let keys = 0;
  let last = performance.now();
  let spaced = 0;
  let frame = 0;
  let trail: { x: number; y: number }[] = [];
  let opened = last;
  const stop = new AbortController();
  const on = { signal: stop.signal };

  function size() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h || `${w}x${h}` === sized) return;
    sized = `${w}x${h}`;
    const across = Math.min(w, h * 1.65);
    shift = (w - across) / 2;
    scale = Math.min(across / FIELD.w, h / FIELD.h);
    const dense = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dense);
    canvas.height = Math.round(h * dense);
    wall.fit(across / scale, h / scale);
    const room = wall.h - BAR.up - 64;
    place.k = Math.min((wall.w - 48) / 300, room / 286);
    place.x = wall.w / 2 - 200 * place.k;
    place.y = 28 + room / 2 - 200 * place.k;
    if (wall.state === 'moving') pause();
    draw(performance.now());
  }
  const slot = (s: Spot): Spot => ({ x: place.x + s.x * place.k, y: place.y + s.y * place.k, r: s.r * place.k });

  function say(text: string, small = '', button?: [string, () => void]) {
    word.querySelector('p')!.textContent = text;
    word.querySelector('small')!.textContent = small;
    game.classList.toggle('over', !!button);
    word.querySelector('.go')!.replaceChildren(...(button ? [pill(button[0], button[1], true)] : []));
    if (button) word.querySelector('button')!.focus({ preventScroll: true });
  }

  function pause() {
    if (paused || wall.state !== 'moving') return;
    paused = true;
    say('Paused', '', ['Carry on', () => { paused = false; say(''); canvas.focus({ preventScroll: true }); }]);
  }

  /** The finished picture slides into place and becomes the next wall. */
  function next(time: number) {
    before = pieces.map((p) => shown(p, time));
    spent += wall.time;
    level++;
    const { w, h, bar } = wall;
    wall = new Wall(spots(0), w, h, WALLS[level]!);
    wall.move(bar);
    slots = pictures[level + 1]!;
    pieces = [];
    counted = new Set();
    opened = time;
    colour();
    say(`Wall ${level + 1} of ${WALLS.length}`, touch ? 'Drag, then let go' : 'Click or press Space');
  }

  function colour(on = true) {
    if (on) document.body.dataset.wall = WALLS[level]!.mood;
    else delete document.body.dataset.wall;
    tint();
  }

  function launch() {
    if (paused || wall.state !== 'ready' || (level && last - opened < 500)) return;
    wall.launch();
    say('');
  }

  /** Hand each newly broken dot its place in the next picture. */
  function collect(time: number) {
    const broke = wall.bricks.flatMap((b, i) => (b.gone && !counted.has(i) ? [i] : []));
    if (!broke.length) return;
    broke.forEach((i) => counted.add(i));
    const due = Math.floor((counted.size * slots.length) / wall.bricks.length);
    for (let n = 0; pieces.length < due; n++) {
      const to = broke[n % broke.length]!;
      const { x, y, r } = wall.bricks[to]!;
      pieces.push({ ...slots[pieces.length]!, from: { x, y, r: Math.min(r, 7) }, since: time + (calm ? -1e4 : n * 14), to });
    }
  }

  /** The stats, in large type below the picture, which is back in its usual place. */
  function result() {
    const panel = document.createElement('div');
    panel.className = 'result';
    const time = Math.max(1, Math.floor(spent + wall.time)), old = best();
    const won = wall.state === 'won';
    if (won && (!old || time < old)) keep(time);
    kept = won ? { level: 0, spent: 0 } : { level, spent: spent + wall.time };
    panel.innerHTML = '<p role="status"></p><div><small></small></div>';
    panel.lastElementChild!.append(pill(won ? 'Play again' : level ? `Try wall ${level + 1} again` : 'Try again', () => play.click(), false));
    aside.append(panel);
    aside.classList.add('scored');
    panel.querySelector('p')!.textContent = won ? `You won in ${clockTime(time)}` : `${counted.size} of ${wall.bricks.length} dots`;
    panel.querySelector('small')!.textContent = !won
      ? `Out of balls on wall ${level + 1} of ${WALLS.length}`
      : !old ? 'All three walls down' : time < old ? `New best, it was ${clockTime(old)}` : `Your best is ${clockTime(old)}`;
    panel.querySelector('button')!.focus({ preventScroll: true });
    if (!wide.matches) panel.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    // It fades as the reader scrolls down. Once it is gone, the page is as it was before the game.
    const clear = () => {
      if (panel.isConnected && !document.body.classList.contains('past')) return;
      removeEventListener('scroll', clear);
      if (!panel.isConnected) return;
      panel.remove();
      aside.classList.remove('scored');
    };
    addEventListener('scroll', clear, { passive: true });
  }

  /** The game is over: every dot goes back to its place in the network, which starts to turn again. */
  function leave(score = false) {
    if (home) return;
    stop.abort();
    watch.disconnect();
    home = last;
    way = pieces.map((p) => ({ spot: shown(p, last), to: p.to }));
    wall.bricks.forEach(({ x, y, r, gone }, to) => gone || way.push({ spot: { x, y, r }, to }));
    // The later walls aren't the network, so their dots share out its places.
    if (level) way.forEach((d, i) => (d.to = i % net.length));
    colour(false);
    Object.assign(canvas.style, { width: `${canvas.clientWidth}px`, height: `${canvas.clientHeight}px` });
    game.querySelectorAll('.word, .score').forEach((el) => el.remove());
    game.classList.remove('over');
    aside.classList.remove('playing');
    aside.classList.add('leaving');
    if (score) result();
    else (kept = { level: 0, spent: 0 }), play.focus({ preventScroll: true });
    if (calm || !game.offsetWidth) gone();
    else draw(last);
  }

  function gone() {
    cancelAnimationFrame(frame);
    stop.abort();
    watch.disconnect();
    game.remove();
    aside.classList.remove('leaving');
  }

  /** Where a broken dot is right now, on its way from the wall to the next picture. */
  const shown = (p: Piece, time: number) => {
    const t = ease((time - p.since) / 620);
    const spot = mix(p.from, slot(p), t);
    spot.y -= Math.sin(Math.PI * t) * 26;
    return spot;
  };

  function dot({ x, y, r }: Spot) {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, Math.max(0, r), 0, 7);
  }

  function draw(time: number) {
    const k = (scale * canvas.width) / (canvas.clientWidth || 1);
    const edge = shift / scale;
    ctx.setTransform(k, 0, 0, k, k * edge, 0);
    ctx.clearRect(-edge, 0, wall.w + edge * 2, wall.h);
    ctx.fillStyle = getComputedStyle(document.body).color;
    ctx.globalAlpha = 1;
    const box = canvas.getBoundingClientRect();
    /** A dot of the picture on the page, in the field's units. */
    const onPage = (rect: DOMRect, d: Spot): Spot => {
      const unit = rect.width / 400 / scale;
      return { x: (rect.left - box.left - shift) / scale + d.x * unit, y: (rect.top - box.top) / scale + d.y * unit, r: d.r * unit };
    };

    if (home) {
      const rect = picture.getBoundingClientRect(), net = at(turned(time));
      const t = (time - home) / 1100;
      const tone = wall.state === 'won' ? 1 : FAINT + (1 - FAINT) * ease(t * 2.5);
      way.forEach(({ spot, to }, i) => {
        ctx.globalAlpha = i < pieces.length ? tone : 1;
        ctx.beginPath();
        dot(mix(spot, onPage(rect, net[to]!), ease(t * 1.5 - (0.5 * i) / way.length)));
        ctx.fill();
      });
      if (t >= 1) gone();
      return;
    }

    if (edge > 1) {
      ctx.globalAlpha = 0.25;
      ctx.fillRect(-1, 0, 1, wall.h - BAR.up + BAR.h);
      ctx.fillRect(wall.w, 0, 1, wall.h - BAR.up + BAR.h);
    }

    // The next picture: faint while it is being built, solid once it is finished.
    const tone = wall.state === 'won' ? FAINT + (1 - FAINT) * ease((time - ended - 350) / 450) : FAINT;
    ctx.globalAlpha = tone;
    ctx.beginPath();
    for (const p of pieces) if (time - p.since >= 620) dot(shown(p, time));
    ctx.fill();
    for (const p of pieces) {
      const t = (time - p.since) / 620;
      if (t >= 1 || t < 0) continue;
      ctx.globalAlpha = 1 - (1 - tone) * ease(t);
      ctx.beginPath();
      dot(shown(p, time));
      ctx.fill();
    }

    // The picture slides into place and becomes the wall.
    const p = calm ? 1 : ease((time - opened) / 700);
    ctx.globalAlpha = 1;
    ctx.beginPath();
    wall.bricks.forEach((b, i) => {
      if (!b.gone) dot(p < 1 ? mix(before?.[i] ?? onPage(from, now[i % now.length]!), b, p) : b);
      else if (!calm && wall.time - b.gone < 0.2 && b.r > 7) dot({ ...b, r: b.r * (1 - (wall.time - b.gone) / 0.2) });
    });
    ctx.fill();

    if (wall.state === 'won' || wall.state === 'lost') return;
    ctx.globalAlpha = p;
    ctx.beginPath();
    ctx.roundRect(wall.bar - wall.length / 2, wall.h - BAR.up, wall.length, BAR.h, BAR.h / 2);
    ctx.fill();
    ctx.beginPath();
    dot({ x: wall.ball.x, y: wall.ball.y, r: BALL });
    ctx.fill();
    if (!calm) trail.forEach((d, i) => {
      ctx.globalAlpha = 0.08 + i * 0.09;
      ctx.beginPath();
      dot({ ...d, r: 2.4 });
      ctx.fill();
    });
  }

  function loop(time: number) {
    const passed = Math.min(0.05, (time - last) / 1000);
    last = time;
    frame = requestAnimationFrame(loop);
    if (home) return draw(time);
    if (!paused) {
      if (keys) wall.move(wall.bar + keys * 560 * passed);
      // The wall keeps turning a little, there and back, while the ball is moving.
      if (!calm && wall.state === 'moving') wall.lay(spots(wall.time));
      const was = wall.state;
      wall.step(passed);
      collect(time);
      if (wall.state !== was && wall.state !== 'moving') {
        ended = time;
        trail = [];
        if (wall.state === 'ready') say(touch ? 'Drag, then let go' : 'Click or press Space');
      }
      if (wall.state === 'moving' && time - spaced > 45) {
        spaced = time;
        trail = [...trail, { x: wall.ball.x, y: wall.ball.y }].slice(-6);
      }
    }
    const [a, b] = [`${wall.balls} ball${wall.balls === 1 ? '' : 's'}`, clockTime(spent + wall.time)];
    const c = `Wall ${level + 1} of ${WALLS.length}`;
    if (ballsLeft!.textContent !== a) ballsLeft!.textContent = a;
    if (clock!.textContent !== b) clock!.textContent = b;
    if (step!.textContent !== c) step!.textContent = c;
    draw(time);
    // A finished picture stands for a moment. Then it is the next wall, or the dots go home.
    if (wall.state === 'won' && level < WALLS.length - 1) {
      if (time - ended > 1500) next(time);
    } else if ((wall.state === 'won' && time - ended > 1400) || (wall.state === 'lost' && time - ended > 300)) leave(true);
  }

  const away = () => (wide.matches ? Number(aside.style.getPropertyValue('--away')) > 0.12 : aside.getBoundingClientRect().bottom < innerHeight * 0.5);
  const point = (e: PointerEvent) => !paused && wall.move((e.clientX - canvas.getBoundingClientRect().left - shift) / scale);
  addEventListener('pointermove', (e) => e.pointerType === 'mouse' && point(e), on);
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); point(e); }, on);
  canvas.addEventListener('pointermove', (e) => e.pointerType !== 'mouse' && point(e), on);
  canvas.addEventListener('pointerup', launch, on);
  game.querySelector('.score button')!.addEventListener('click', () => leave(), on);

  const held = new Set<string>();
  const steer = () => (keys = Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft')));
  addEventListener('keydown', (e) => {
    if (!aside.classList.contains('playing') || away()) return;
    if (e.key === 'Escape') return leave();
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { held.add(e.key); steer(); e.preventDefault(); }
    if (e.key === ' ' && !(e.target as Element).closest?.('button, a, summary')) { launch(); e.preventDefault(); }
  }, on);
  addEventListener('keyup', (e) => { held.delete(e.key); steer(); }, on);
  addEventListener('blur', () => { held.clear(); steer(); pause(); }, on);
  document.addEventListener('visibilitychange', () => document.hidden && pause(), on);

  // Scrolling away pauses the game. On wide screens it fades, and the network fades back in.
  addEventListener('scroll', () => {
    if (away()) pause();
  }, { ...on, passive: true });

  const watch = new ResizeObserver(size);
  watch.observe(canvas);
  size();
  colour();
  if (level) say(`Wall ${level + 1} of ${WALLS.length}`, touch ? 'Drag, then let go' : 'Click or press Space');
  else say(touch ? 'Drag to move the bar' : 'Move the bar with your mouse or arrow keys', touch ? 'Let go to start the ball' : 'Click or press Space to start');
  canvas.focus({ preventScroll: true });
  frame = requestAnimationFrame(loop);
}

function pill(label: string, act: () => void, solid: boolean) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = solid ? 'pill solid' : 'pill';
  el.textContent = label;
  el.addEventListener('click', act);
  return el;
}
