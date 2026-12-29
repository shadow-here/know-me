// Arrow keys and swipes move to the next or previous poem.
// The new colour comes in from the side you are heading towards.
const go = (rel: 'next' | 'prev') => {
  const link = document.querySelector<HTMLAnchorElement>(`.turn a[rel=${rel}]`);
  if (!link || document.querySelector('#menu[open]')) return;
  try { sessionStorage.setItem('spot', JSON.stringify([rel === 'next' ? 1 : 0, 0.5])); } catch {}
  location.href = link.href;
};

addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.key === 'ArrowRight') go('next');
  if (e.key === 'ArrowLeft') go('prev');
});

let from: { x: number; y: number; at: number } | null = null;
addEventListener('touchstart', (e) => {
  const { clientX: x, clientY: y } = e.touches[0]!;
  // Leave pinching, zoomed pages and the browser's own edge swipe alone.
  const ours = e.touches.length === 1 && (visualViewport?.scale ?? 1) < 1.05 && x > 24 && x < innerWidth - 24;
  from = ours ? { x, y, at: e.timeStamp } : null;
}, { passive: true });
addEventListener('touchend', (e) => {
  if (!from) return;
  const { clientX, clientY } = e.changedTouches[0]!;
  const dx = clientX - from.x, dy = clientY - from.y;
  if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy) && e.timeStamp - from.at < 700) go(dx < 0 ? 'next' : 'prev');
  from = null;
}, { passive: true });
