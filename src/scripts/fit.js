// Sets a poem as large as it can be while the whole page still fits in the window.
// Small screens put the picture above the poem and scroll, so they keep their own size.
(() => {
  const leaf = document.querySelector('.leaf');
  const lines = [...leaf.querySelectorAll('.poem p span')];
  const small = matchMedia('(max-width: 899px)');
  const MIN = 14, MAX = 34, EASY = 20;
  const set = (size) => leaf.style.setProperty('--size', `${size}px`);
  const end = leaf.querySelector('.poem').lastElementChild, turn = leaf.querySelector('.turn');
  // offsetTop ignores the opening animation, which moves the verses.
  const fits = () => end.offsetTop + end.offsetHeight - leaf.offsetTop + turn.offsetHeight <= innerHeight - 2;
  const whole = () => lines.every((l) => l.offsetHeight < parseFloat(getComputedStyle(l).lineHeight) * 1.5);

  // The largest size, in quarter pixels, that passes the test.
  const largest = (test) => {
    let lo = MIN * 4, hi = MAX * 4;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      set(mid / 4);
      if (test()) lo = mid; else hi = mid - 1;
    }
    return lo / 4;
  };
  const fit = () => {
    if (small.matches) return leaf.style.removeProperty('--size');
    // Measure without a scrollbar, because it takes up width.
    document.documentElement.style.overflow = 'hidden';
    // Keep every line in one piece if that still reads easily. If not, let long lines wrap.
    const tidy = largest(() => fits() && whole());
    set(tidy >= EASY ? tidy : largest(fits));
    document.documentElement.style.overflow = '';
  };

  let due;
  fit();
  document.fonts.ready.then(fit);
  addEventListener('resize', () => { cancelAnimationFrame(due); due = requestAnimationFrame(fit); });
})();
