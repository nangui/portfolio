/**
 * Syntax colours of the code blocks: the site's ink, its grey and one dark orange, on a paper
 * slightly darker than the page. Each is above 4.5:1 on that paper (ink 15.3, grey 5.9,
 * dark orange 5.6), so no token can fail contrast. Plain .mjs: astro.config.mjs imports it.
 */
const ink = '#0d0d0d';
const soft = '#5c554c';
const burnt = '#a23a0b';
const paper = '#ece5d8';

/** @type {import('shiki').ThemeRegistration} */
export const siteCodeTheme = {
  name: 'laterite',
  type: 'light',
  colors: {
    'editor.background': paper,
    'editor.foreground': ink,
  },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: soft, fontStyle: 'italic' } },
    {
      scope: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.operator.new', 'entity.name.tag'],
      settings: { foreground: burnt },
    },
    {
      scope: ['string', 'constant.numeric', 'constant.language', 'constant.character', 'markup.inline.raw'],
      settings: { foreground: soft },
    },
  ],
};
