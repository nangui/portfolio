export const palette = {
  sand: '#F2E8D5',
  cream: '#FAF5E9',
  ochre: '#E8A33D',
  indigo: '#1B1F5E',
  ink: '#14163F',
  brick: '#C8452C',
  brickDark: '#B23A22',
} as const;

export type PaletteKey = keyof typeof palette;

export interface TextPair {
  fg: PaletteKey;
  bg: PaletteKey;
  /** Large text (>= 24px, or >= 18.66px bold) only needs 3:1 */
  large: boolean;
}

/** Every text/background pair used by the poster design. Cream text on ochre is forbidden. */
export const textPairs: ReadonlyArray<TextPair> = [
  { fg: 'ink', bg: 'sand', large: false },
  { fg: 'ink', bg: 'cream', large: false },
  { fg: 'indigo', bg: 'cream', large: false },
  { fg: 'brickDark', bg: 'cream', large: false },
  { fg: 'indigo', bg: 'sand', large: false },
  { fg: 'cream', bg: 'indigo', large: false },
  { fg: 'sand', bg: 'indigo', large: false },
  { fg: 'ochre', bg: 'indigo', large: true },
  { fg: 'indigo', bg: 'ochre', large: false },
  { fg: 'cream', bg: 'brickDark', large: false },
  { fg: 'brickDark', bg: 'sand', large: false },
  // Hero copy while the travelling sun passes behind it
  { fg: 'ink', bg: 'ochre', large: false },
];

const channel = (value: number): number => {
  const s = value / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string): number => {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) throw new Error(`Expected #RRGGBB, got "${hex}"`);
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => channel(parseInt(h, 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2.x contrast ratio between two #RRGGBB colours. */
export function contrastRatio(fg: string, bg: string): number {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
