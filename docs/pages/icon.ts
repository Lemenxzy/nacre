import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'icon',
  title: '图标 Icon',
  summary: '线性图标，五档尺寸（12 / 14 / 16 / 18 / 20，默认 16）；颜色传 token 名。可用的名字是 ICONS 的键（IconName）。行首的类型徽记用 IconBadge；图标钮用 IconButton，它要求写名字。',
  status: 'stable',
  components: ['Icon', 'IconBadge'],
  usage: { fn: 'IconUsage', title: '用法', description: '图标配文字时是装饰，不给 accessibilityLabel，读屏只读文字。' },
  examples: [
    { fn: 'IconBadges', title: '类型徽记', description: '通知、转接和客户资质行分别用 32、24、36pt 徽记。按语气配底色与图标色，小号圆底也可传自定义图标。只有徽记单独传意时才给 label。' },
    { fn: 'IconSizes', title: '尺寸', description: '只用 12 / 14 / 16 / 18 / 20。行内配 small 字用 14，正文配 16。' },
    { fn: 'IconColors', title: '颜色', description: 'color 传 theme.json 的颜色 token 名（SVG 用 tintColor 着色，text-* 类管不到）；状态图标配状态色，并且旁边写清文字。' },
    { fn: 'IconCatalog', title: '图标全集', description: 'ICONS 里所有可用的名字；悬停看全名。', wide: true, touch: 'ICONS 里所有可用的名字，名字写在图标下方。' },
  ],
  a11y: [
    '默认不进读屏树（装饰）；图标单独表达含义时传 accessibilityLabel，它才会被读出。',
    '可点的图标不要用 Icon 自己包按钮，用 IconButton（label 必填，自动作为提示）。',
  ],
  dos: ['尺寸只用 12 / 14 / 16 / 18 / 20', '状态图标配状态色 token', '颜色写 token 名（muted-foreground、warning…）'],
  donts: ['用图标代替文字表达唯一含义', '图标染品牌色当装饰', '用 class 的 text-* 给图标上色（不生效）'],
  related: ['icon-button', 'button'],
  en: {
    title: 'Icon',
    summary: 'Line icons in five sizes (12 / 14 / 16 / 18 / 20, 16 by default); pass a token name for the color. Valid names are the keys of ICONS (IconName). Use IconBadge for leading type indicators. For icon buttons use IconButton, which requires a name.',
    examples: {
      IconBadges: { title: 'Type badges', description: 'Use 32pt badges for notifications, 24pt for transfer targets, and 36pt for qualifications. The small round version also accepts a custom icon renderer. Supply a label when the badge conveys meaning on its own.' },
      IconUsage: { title: 'Usage', description: 'An icon next to text is decorative: give it no accessibilityLabel, and screen readers read only the text.' },
      IconSizes: { title: 'Sizes', description: 'Use only 12 / 14 / 16 / 18 / 20. Use 14 inline with small text and 16 with body text.' },
      IconColors: { title: 'Colors', description: 'color takes a color token name from theme.json (SVGs are colored with tintColor, which text-* classes don’t reach); status icons use status colors, with text next to them that says it plainly.' },
      IconCatalog: { title: 'All icons', description: 'Every name available in ICONS; hover to see the full name.', touch: 'Every name available in ICONS, written under each icon.' },
    },
    a11y: [
      'Not in the accessibility tree by default (decorative); pass accessibilityLabel only when the icon carries meaning on its own, and then it is read.',
      'Don’t wrap Icon in a button to make it clickable; use IconButton (label required, also used as the tooltip).',
    ],
    dos: ['Use only 12 / 14 / 16 / 18 / 20', 'Pair status icons with status color tokens', 'Write colors as token names (muted-foreground, warning…)'],
    donts: ['Rely on an icon alone to carry a meaning instead of text', 'Tint icons with the brand color as decoration', 'Color icons with text-* classes (it has no effect)'],
  },
}
