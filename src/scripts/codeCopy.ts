/**
 * The "copy the code" button of the articles' code blocks. Not a motion: wired for every
 * visitor. Each block gets a button that is always visible, named in the page's language, and
 * the result is written in the page's polite live region, as the "copy the address" button
 * does (motion/copy.ts). The block's bar is drawn in CSS before this runs: nothing moves.
 */
const RESET_AFTER_MS = 4000;

export function initCodeCopy(root: ParentNode = document): void {
  const host = root.querySelector<HTMLElement>('[data-code-copy]');
  if (!host || !navigator.clipboard) return;
  const label = host.dataset.copyLabel ?? '';
  const copied = host.dataset.copiedLabel ?? '';
  const status = document.getElementById('code-copy-status');
  let timer: ReturnType<typeof setTimeout> | undefined;

  for (const block of host.querySelectorAll<HTMLElement>('pre.astro-code')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';
    block.before(wrapper);
    wrapper.append(block);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-copy';
    // Both texts are in the button, one over the other: its name never changes, nor its width
    const idle = document.createElement('span');
    idle.textContent = label;
    const done = document.createElement('span');
    done.textContent = copied;
    done.setAttribute('aria-hidden', 'true');
    button.append(idle, done);

    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(block.querySelector('code')?.textContent ?? '');
      } catch {
        return;
      }
      document.querySelectorAll('.code-copy.is-copied').forEach((other) => other.classList.remove('is-copied'));
      button.classList.add('is-copied');
      clearTimeout(timer);
      if (status) {
        // Emptied first so that a second copy is announced again
        status.textContent = '';
        requestAnimationFrame(() => {
          status.textContent = copied;
        });
      }
      timer = setTimeout(() => {
        button.classList.remove('is-copied');
        if (status) status.textContent = '';
      }, RESET_AFTER_MS);
    });
    // Before the block: the button is reached first, then the block if it scrolls
    wrapper.prepend(button);
  }
}
