// Prints a poem's picture: ink dots grow outwards from where the title was clicked until they join up.
// The picture itself is a mask on the box, so the dots only show where there is a line.
const box = document.querySelector<HTMLElement>('.art');
if (box && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // On a slow connection, wait for the picture so the ink never spreads over nothing.
  const picture = new Image();
  picture.src = box.style.getPropertyValue('--art').replace(/^\s*url\(["']?|["']?\)\s*$/g, '');
  picture.decode().catch(() => {}).then(() => print(box));
}

function print(box: HTMLElement) {
  const { width, height, left, top } = box.getBoundingClientRect();
  const canvas = box.appendChild(document.createElement('canvas'));
  const k = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = width * k;
  canvas.height = height * k;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(k, k);
  ctx.fillStyle = getComputedStyle(box).color;

  const style = document.documentElement.style;
  const at = (name: string, size: number) => (parseFloat(style.getPropertyValue(name) || '50') / 100) * size;
  const x0 = at('--x', innerWidth) - left, y0 = at('--y', innerHeight) - top;
  const pitch = Math.max(11, width / 52), full = pitch * 0.62;
  const dots: [number, number, number][] = [];
  let far = 0;
  for (let j = 0, y = 0; y < height + pitch; y = ++j * pitch * 0.866)
    for (let x = j % 2 ? pitch / 2 : 0; x < width + pitch; x += pitch) {
      const d = Math.hypot(x - x0, y - y0) * (0.92 + 0.16 * Math.abs(Math.sin(x * 12.9 + y * 78.2)));
      far = Math.max(far, d);
      dots.push([x, y, d]);
    }

  const wait = 380, time = 1700, soft = far * 0.45;
  let start = 0;
  requestAnimationFrame(function frame(now) {
    start ||= now;
    const t = Math.max(0, Math.min(1, (now - start - wait) / time));
    const reach = (1 - (1 - t) ** 2) * (far + soft);
    ctx.clearRect(0, 0, width, height);
    ctx.beginPath();
    for (const [x, y, d] of dots) {
      const r = full * Math.max(0, Math.min(1, (reach - d) / soft));
      if (r > 0.2) ctx.moveTo(x + r, y), ctx.arc(x, y, r, 0, 7);
    }
    ctx.fill();
    if (t < 1) return requestAnimationFrame(frame);
    box.classList.add('done');
    canvas.remove();
  });
}
