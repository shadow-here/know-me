// Opening and closing a poem. Browsers without page transitions simply change page.
(() => {
  const root = document.documentElement;
  const isPoem = (url) => /\/poems\/[^/]+\/(index\.html)?$/.test(new URL(url, location.href).pathname);
  const titleFor = (url) => {
    const path = new URL(url).pathname;
    const link = [...document.querySelectorAll('.titles a, a.title')].find((a) => new URL(a.href).pathname === path);
    return link && (link.querySelector('.title') ?? link);
  };
  const spot = (x, y) => (root.style.setProperty('--x', `${x * 100}%`), root.style.setProperty('--y', `${y * 100}%`));

  // Remember where the click was, so the colour spreads from there.
  addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || !isPoem(a.href)) return;
    const box = a.getBoundingClientRect();
    const [x, y] = e.detail ? [e.clientX, e.clientY] : [box.left + 40, box.top + box.height / 2];
    try { sessionStorage.setItem('spot', JSON.stringify([x / innerWidth, y / innerHeight])); } catch {}
  }, true);

  if (isPoem(location.href)) try { spot(...JSON.parse(sessionStorage.getItem('spot'))); } catch {}

  // A browser may skip the animation, for example in a background tab. That is fine.
  const quiet = (t) => [t.ready, t.finished].forEach((p) => p.catch(() => {}));

  addEventListener('pageswap', (e) => {
    if (e.viewTransition) quiet(e.viewTransition);
    const to = e.activation?.entry?.url;
    const title = e.viewTransition && to && isPoem(to) && titleFor(to);
    if (title) title.style.viewTransitionName = 'poem-title';
  });

  addEventListener('pagereveal', (e) => {
    document.querySelectorAll('.title').forEach((t) => (t.style.viewTransitionName = ''));
    const from = window.navigation?.activation?.from?.url;
    if (!e.viewTransition) return;
    quiet(e.viewTransition);
    let title;
    if (isPoem(location.href)) root.classList.add('opens');
    else if (from && isPoem(from) && (title = titleFor(from))) {
      const box = title.getBoundingClientRect();
      spot((box.left + 40) / innerWidth, (box.top + box.height / 2) / innerHeight);
      title.style.viewTransitionName = 'poem-title';
      root.classList.add('closes');
    }
    e.viewTransition.finished.catch(() => {}).then(() => {
      root.classList.remove('opens', 'closes');
      if (title) title.style.viewTransitionName = '';
    });
  });
})();
