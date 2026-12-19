/**
 * Length of the longest word of a page title. The style sheet sizes the title from it, so a
 * name such as Kalabash or TypeScript stays on one line instead of losing its last letter.
 */
export const longestWord = (text: string) => Math.max(...text.split(/\s+/).map((word) => word.length));
