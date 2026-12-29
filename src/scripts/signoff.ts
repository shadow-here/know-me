/* The sign-off demo: three signatures release a payment, and the payment builds one part of the bridge. */
const box = document.querySelector<HTMLElement>('#signoff');
if (box) signoff(box);

function signoff(box: HTMLElement) {
  const all = <T extends Element>(q: string) => [...box.querySelectorAll<T>(q)];
  const signers = all<HTMLButtonElement>('[aria-pressed]');
  const again = box.querySelector<HTMLButtonElement>('.again')!;
  const status = box.querySelector<HTMLElement>('[role=status]')!;
  const built = all<SVGGElement>('svg g');
  const rows = all<HTMLElement>('.ledger li');
  const part = (i: number) => rows[i]!.querySelector('b')!.textContent!;
  const note = (i: number, text: string) => (rows[i]!.querySelector('span')!.textContent = text);
  let now = 0;
  let wait = 0;

  function start() {
    now = 0;
    built.forEach((g) => g.classList.remove('built'));
    rows.forEach((_, i) => note(i, 'Waiting'));
    signers.forEach((b) => (b.hidden = false));
    again.hidden = true;
    clear();
    status.textContent = `${part(0)}: 3 signatures needed.`;
  }

  function clear() {
    wait = 0;
    signers.forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }

  function sign(button: HTMLButtonElement) {
    // A signature can't be taken back, and nothing is signed while a payment goes through.
    if (wait || button.getAttribute('aria-pressed') === 'true') return;
    button.setAttribute('aria-pressed', 'true');
    const left = signers.filter((b) => b.getAttribute('aria-pressed') !== 'true').length;
    note(now, `${3 - left} of 3 signed`);
    if (left) {
      status.textContent = `${button.textContent} signed. ${left} more to go.`;
      return;
    }
    built[now]!.classList.add('built');
    note(now, '₹25 lakh paid');
    status.textContent = `All three signed, so ₹25 lakh is released. ${part(now)} built.`;
    wait = window.setTimeout(() => {
      now++;
      clear();
      if (now < built.length) {
        status.textContent = `${part(now)}: 3 signatures needed.`;
        return;
      }
      const inside = box.contains(document.activeElement);
      signers.forEach((b) => (b.hidden = true));
      again.hidden = false;
      if (inside) again.focus({ preventScroll: true });
      status.textContent = 'The bridge is finished: ₹1 crore paid, with 12 signatures on record.';
    }, 1600);
  }

  signers.forEach((b) => b.addEventListener('click', () => sign(b)));
  again.addEventListener('click', () => {
    start();
    signers[0]!.focus({ preventScroll: true });
  });
  box.classList.add('on');
}
