import { FORMS, project, type FormName } from '../lib/forms';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 900px)');
const sections = [...document.querySelectorAll<HTMLElement>('main > section')];
const own = sections.map((s) => s.dataset.form as FormName);
// Every page opens from the network, then settles into its own picture.
const forms: FormName[] = own[0] === 'graph' ? own : ['graph', ...own];
const lead = forms.length - own.length;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (t: number) => t * t * (3 - 2 * t);
// How far the network has turned.
const turned = (time: number) => (still.matches ? 0.35 : 0.35 + time * 0.00016 + scrollY * 0.0011);

/* Page mood: the section across the middle of the screen sets the colours. */
function mood() {
  const mid = innerHeight * 0.55;
  if (!sections.length) return;
  const now = sections.findLast((s) => s.getBoundingClientRect().top <= mid) ?? sections[0]!;
  // During the game the opening section takes the colours of the wall.
  const next = (now === sections[0] && document.body.dataset.wall) || (now.dataset.mood ?? 'work');
  if (document.body.dataset.mood !== next) document.body.dataset.mood = next;
  // On wide screens the dot picture stays, so the button or score under it fades as the opening scrolls by.
  const away = wide.matches ? clamp((innerHeight * 0.95 - sections[0]!.getBoundingClientRect().bottom) / (innerHeight * 0.55)) : 0;
  document.querySelector<HTMLElement>('aside')?.style.setProperty('--away', away.toFixed(3));
  document.body.classList.toggle('going', away > 0);
  document.body.classList.toggle('past', away === 1);
}
addEventListener('scroll', mood, { passive: true });
addEventListener('resize', mood);
mood();

/* The symbol: scrolling from one section to the next turns one form into the other. */
const canvas = document.querySelector<HTMLCanvasElement>('#symbol');
if (canvas) symbol(canvas);

function symbol(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const count = FORMS.graph.length;
  let size = 0;
  let at = 0; // position along the list of sections, smoothed
  let push = 0; // strength of the pointer's push, 0 to 1
  let pushing = false;
  const pointer = { x: 200, y: 200 };
  let last = '';

  function target() {
    if (!wide.matches) return lead;
    return lead + sections
      .slice(1)
      .reduce((sum, s) => sum + clamp((innerHeight * 0.74 - s.getBoundingClientRect().top) / (innerHeight * 0.52)), 0);
  }

  function draw(time: number) {
    const calm = still.matches;
    const goal = target();
    at = calm ? Math.round(goal) : Math.abs(goal - at) < 0.001 ? goal : at + (goal - at) * 0.16;
    push += ((pushing && !calm ? 1 : 0) - push) * 0.12;

    const i = Math.min(Math.floor(at), forms.length - 1);
    const j = Math.min(i + 1, forms.length - 1);
    const t = at - i;
    const from = FORMS[forms[i]!], to = FORMS[forms[j]!];
    const angle = turned(time);
    const turning = !calm && (forms[i] === 'graph' || (t > 0 && forms[j] === 'graph'));
    const colour = getComputedStyle(document.body).color;

    const key = `${at.toFixed(3)}|${push.toFixed(2)}|${pointer.x | 0},${pointer.y | 0}|${colour}|${size}`;
    if (!turning && key === last) return;
    last = key;

    const k = canvas.width / 400;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, 400, 400);
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (let n = 0; n < count; n++) {
      let a = from[n]!, b = to[n]!;
      if (forms[i] === 'graph') a = project(a, angle);
      if (forms[j] === 'graph') b = project(b, angle);
      // Dots leave a little after one another, top to bottom.
      const p = from === to ? 0 : ease(clamp(t * 1.6 - (0.6 * n) / count));
      const drift = Math.sin(Math.PI * p) * 16;
      let x = a.x + (b.x - a.x) * p + Math.cos(n * 2.4) * drift;
      let y = a.y + (b.y - a.y) * p + Math.sin(n * 2.4) * drift;
      const r = a.r + (b.r - a.r) * p;
      if (push > 0.01) {
        const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - d / 74) ** 2 * 30 * push;
        x += (dx / d) * f;
        y += (dy / d) * f;
      }
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, 7);
    }
    ctx.fill();
  }

  function resize() {
    size = canvas.clientWidth;
    canvas.width = canvas.height = Math.round(size * Math.min(devicePixelRatio || 1, 2));
    last = '';
    draw(performance.now());
  }
  new ResizeObserver(resize).observe(canvas);

  let frame = 0;
  const loop = (time: number) => {
    draw(time);
    frame = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    if (e!.isIntersecting) frame = requestAnimationFrame(loop);
  }).observe(canvas);

  canvas.addEventListener('pointermove', (e) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - box.left) / box.width) * 400;
    pointer.y = ((e.clientY - box.top) / box.height) * 400;
    pushing = true;
  });
  canvas.addEventListener('pointerleave', () => (pushing = false));
}

/* The game on the home page: the network's dots become a wall, and the broken ones build the next. It loads when Play is pressed. */
const play = document.querySelector<HTMLButtonElement>('#play');
play?.addEventListener('click', async () => {
  const { start } = await import('./wall');
  const dots = (name: FormName) => [...new Map(FORMS[name].map((d) => [`${d.x},${d.y},${d.z}`, d])).values()];
  start({ aside: play.closest('aside')!, picture: canvas!, play, dots, turn: project, turned, tint: mood });
});

/* Headings settle into place and their dot on the line fills in. */
const seen = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('seen'), seen.unobserve(e.target))),
  { rootMargin: '0px 0px -18% 0px' },
);
document.querySelectorAll('.stop, .prose h2').forEach((el) => seen.observe(el));

/* Menu and copy button. */
const menu = document.querySelector<HTMLDetailsElement>('#menu')!;
menu.addEventListener('click', (e) => (e.target as Element).closest('a') && (menu.open = false));
document.addEventListener('click', (e) => !menu.contains(e.target as Node) && (menu.open = false));
addEventListener('keydown', (e) => e.key === 'Escape' && (menu.open = false));

const copy = document.querySelector<HTMLButtonElement>('#copy');
copy?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copy.dataset.email!);
    copy.textContent = 'Copied';
  } catch {
    getSelection()?.selectAllChildren(document.querySelector('#address')!);
    copy.textContent = 'Selected, now copy';
  }
  setTimeout(() => (copy.textContent = 'Copy email'), 2400);
});
