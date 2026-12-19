/**
 * The preview beside a project row. It sits in the empty part of the name column, so it never
 * covers the words being read, and trails the pointer vertically. With the keyboard it opens at
 * the height of the focused row. Escape closes it (WCAG 1.4.13). It is decoration: the row says
 * everything in text, and on touch screens and narrow windows the CSS hides it.
 */
export function initPreview(root: ParentNode = document): void {
  const peek = root.querySelector<HTMLElement>('[data-preview]');
  const box = root.querySelector<HTMLElement>('[data-preview-rows]');
  if (!peek || !box) return;
  // The picture is made here: an <img> without a source is not valid HTML
  const picture = document.createElement('img');
  picture.alt = '';
  picture.hidden = true;
  peek.prepend(picture);
  const words = peek.querySelector('p')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let live = false;

  const place = (): void => {
    const ease = still.matches ? 1 : 0.16;
    x += (tx - x) * ease;
    y += (ty - y) * ease;
    peek.style.setProperty('--px', `${x.toFixed(1)}px`);
    peek.style.setProperty('--py', `${y.toFixed(1)}px`);
    peek.style.setProperty('--pr', `${(still.matches ? -4 : Math.max(-12, Math.min(12, (tx - x) * 0.08 - 4))).toFixed(2)}deg`);
    if (live) requestAnimationFrame(place);
  };
  const aim = (cx: number, cy: number): void => {
    const height = peek.offsetHeight;
    const rect = box.getBoundingClientRect();
    tx = rect.left + rect.width * 0.255 + (cx - innerWidth / 2) * 0.05;
    ty = Math.max(16, Math.min(innerHeight - height - 16, cy - height / 2));
  };
  const shut = (): void => {
    peek.classList.remove('on');
    live = false;
  };
  const open = (row: HTMLElement, cx: number, cy: number, jump = false): void => {
    const { img, fact } = row.dataset;
    if (!img && !fact) return shut();
    picture.hidden = !img;
    words.hidden = Boolean(img);
    if (img) picture.src = img;
    else words.textContent = fact ?? '';
    aim(cx, cy);
    if (jump || !live) {
      x = tx;
      y = ty;
    }
    peek.classList.add('on');
    if (!live) {
      live = true;
      requestAnimationFrame(place);
    }
  };

  addEventListener('keydown', (event) => {
    if (event.key === 'Escape') shut();
  });
  box.querySelectorAll<HTMLElement>('a').forEach((row) => {
    row.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') open(row, event.clientX, event.clientY);
    });
    row.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'touch') aim(event.clientX, event.clientY);
    });
    row.addEventListener('pointerleave', shut);
    row.addEventListener('focus', () => {
      if (!row.matches(':focus-visible')) return;
      const rect = row.getBoundingClientRect();
      open(row, innerWidth / 2, rect.top + rect.height / 2, true);
    });
    row.addEventListener('blur', shut);
  });
}
