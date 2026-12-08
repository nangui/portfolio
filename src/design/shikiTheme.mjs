/**
 * Syntax colours of the code blocks: the poster's inks, nothing else. Three colours on cream,
 * each above 4.5:1 (ink 15.6, indigo 13.6, dark brick 5.5), so no token can fail contrast.
 * The values are those of src/design/palette.ts (tests/build/pages.test.ts checks the output).
 * Plain .mjs: astro.config.mjs imports it.
 */
const ink = '#14163F';
const indigo = '#1B1F5E';
const brickDark = '#B23A22';
const cream = '#FAF5E9';

/** @type {import('shiki').ThemeRegistration} */
export const posterCodeTheme = {
  name: 'affiche',
  type: 'light',
  colors: {
    'editor.background': cream,
    'editor.foreground': ink,
  },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: indigo, fontStyle: 'italic' } },
    {
      scope: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.operator.new', 'entity.name.tag'],
      settings: { foreground: brickDark },
    },
    {
      scope: ['string', 'constant.numeric', 'constant.language', 'constant.character', 'markup.inline.raw'],
      settings: { foreground: indigo },
    },
  ],
};
