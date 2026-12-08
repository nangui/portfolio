/** The figures printed on the posters ("−60 %", "13") and how they count up. Pure functions. */

export type Figure = { prefix: string; value: number; suffix: string };

/**
 * Splits a figure into what stays still and the whole number that counts. Returns null when
 * the text is not one whole number ("38/40", "Sénégal", "1,5"): it is then left as written.
 */
export function parseFigure(text: string): Figure | null {
  const match = text.trim().match(/^(\D*?)(\d+)(\D*)$/);
  if (!match) return null;
  return { prefix: match[1], value: Number(match[2]), suffix: match[3] };
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** The number shown at `progress` (0 to 1) on the way to `target`, as a whole number. */
export function countValue(target: number, progress: number): number {
  const p = Math.min(Math.max(progress, 0), 1);
  return Math.round(target * easeOutCubic(p));
}

/** A step of the hero count, on two digits: 01, 02 … 21. */
export function padStep(step: number): string {
  return String(step).padStart(2, '0');
}
