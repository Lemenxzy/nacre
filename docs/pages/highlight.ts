import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'highlight',
  title: '高亮 Highlight',
  summary: '搜索结果里命中关键字的部分换品牌文字色（brand-text）并加到 500，不加底色；单行，放不下截断。',
  status: 'stable',
  components: ['Highlight'],
  usage: { fn: 'HighlightUsage', title: '用法' },
  examples: [
    { fn: 'HighlightSearch', title: '跟随搜索框', description: 'keyword 直接接搜索框的值，结果边输边高亮；关键字为空时整行原样显示。', wide: true },
    { fn: 'HighlightMatches', title: '多处命中与大小写', description: '同一行里每一处命中都高亮，不区分大小写，显示的仍是原文的大小写。' },
  ],
  a11y: ['读屏读整行原文，高亮只是视觉强调，不单独念。'],
  dos: ['只高亮用户输入的关键字', '其余文字用 muted-foreground，命中段才跳出来'],
  donts: ['用来强调普通文案', '在多行正文里用（Highlight 是单行，会截断）'],
  related: ['search-field', 'list'],
  en: {
    title: 'Highlight',
    summary: 'Gives the parts of a search result that match the keyword the brand text color (brand-text) at weight 500, with no background; single line, truncated when it doesn’t fit.',
    examples: {
      HighlightUsage: { title: 'Usage' },
      HighlightSearch: { title: 'Following a search field', description: 'keyword takes the search field’s value directly, so results highlight as you type; with an empty keyword the whole line shows as is.' },
      HighlightMatches: { title: 'Multiple matches and case', description: 'Every match in the line is highlighted, case-insensitively, and the original case is kept in what’s shown.' },
    },
    a11y: ['Screen readers read the whole original line; the highlight is visual emphasis only and isn’t read separately.'],
    dos: ['Highlight only the keyword the user typed', 'Use muted-foreground for the rest so only the matches stand out'],
    donts: ['Use it to emphasize ordinary copy', 'Use it in multi-line body text (Highlight is single-line and truncates)'],
  },
}
