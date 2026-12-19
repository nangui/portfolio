/**
 * The two things that react on the home page. The deck of product pictures leans toward the
 * pointer and fans out as it comes close; a press sends the top card to the back and the
 * caption follows. The list of technologies shows where each one was shipped. Nothing moves
 * unless the visitor does, and the lean is off when reduced motion is asked for.
 */
export function initDeck(root: ParentNode = document): void {
  const deck = root.querySelector<HTMLElement>('[data-deck]');
  const caption = root.querySelector<HTMLElement>('[data-deck-caption]');
  if (!deck || !caption) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  addEventListener(
    'pointermove',
    (event) => {
      if (still.matches || event.pointerType === 'touch') return;
      const rect = deck.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      deck.style.setProperty('--ry', `${((dx / innerWidth) * 30 - 6).toFixed(2)}deg`);
      deck.style.setProperty('--rx', `${((-dy / innerHeight) * 22 + 4).toFixed(2)}deg`);
      deck.style.setProperty('--fan', `${(Math.max(0, 1 - Math.hypot(dx, dy) / 520) * 46).toFixed(1)}px`);
    },
    { passive: true }
  );

  deck.addEventListener('click', () => {
    const cards = [...deck.querySelectorAll<HTMLElement>('img')];
    cards.forEach((card) => {
      card.dataset.at = String((Number(card.dataset.at) + 2) % 3);
    });
    const top = cards.find((card) => card.dataset.at === '0');
    if (!top) return;
    caption.querySelector('b')!.textContent = top.dataset.title ?? '';
    caption.querySelector('span')!.textContent = top.dataset.note ?? '';
  });
}

export function initStack(root: ParentNode = document): void {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-tech]')];
  const name = root.querySelector<HTMLElement>('[data-used-name]');
  const list = root.querySelector<HTMLElement>('[data-used-list]');
  const link = root.querySelector<HTMLAnchorElement>('[data-used-link]');
  if (!buttons.length || !name || !list || !link) return;

  const pick = (chosen: HTMLButtonElement): void => {
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === chosen)));
    name.textContent = chosen.textContent;
    link.textContent = `What I built with ${chosen.textContent}`;
    link.href = chosen.dataset.href ?? '#';
    list.replaceChildren(
      ...(chosen.dataset.used ?? '').split('|').map((project) => {
        const item = document.createElement('li');
        item.textContent = project;
        return item;
      })
    );
  };
  buttons.forEach((button) => button.addEventListener('click', () => pick(button)));
}
