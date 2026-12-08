/**
 * The "copy the address" button. Not a motion: it is wired at boot for every visitor, reduced
 * motion included, and does not wait for GSAP (on a phone the first tap is what would load it).
 * The result is written in the polite live region next to the button. If the clipboard is
 * refused, the button opens the mail application instead.
 */
const CLEAR_AFTER_MS = 4000;

export function initCopyEmail(root: ParentNode = document): () => void {
  const buttons = [...root.querySelectorAll<HTMLElement>('[data-copy-email]')];
  const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();

  const onClick = async (event: Event) => {
    const button = event.currentTarget as HTMLElement;
    const email = button.dataset.copyEmail;
    if (!email) return;
    const statusId = button.getAttribute('aria-describedby');
    const status = statusId ? document.getElementById(statusId) : null;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    if (!status) return;
    // Emptied first so that a second copy is announced again
    status.textContent = '';
    clearTimeout(timers.get(button));
    requestAnimationFrame(() => {
      status.textContent = button.dataset.copiedLabel ?? '';
    });
    timers.set(
      button,
      setTimeout(() => {
        status.textContent = '';
      }, CLEAR_AFTER_MS),
    );
  };

  buttons.forEach((button) => button.addEventListener('click', onClick));
  return () => {
    buttons.forEach((button) => button.removeEventListener('click', onClick));
    timers.forEach((timer) => clearTimeout(timer));
  };
}
