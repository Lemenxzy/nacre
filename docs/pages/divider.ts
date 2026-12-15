import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'divider',
  title: '分隔线 Divider',
  summary: '1pt border 色的细线，给同一块内容里的分组；默认横向撑满宽，vertical 竖向撑满高。块与块之间用留白，不用线。',
  status: 'stable',
  components: ['Divider'],
  usage: { fn: 'DividerUsage', title: '用法', description: '横向：父容器给宽，线撑满；上下的间距由父容器的 gap 决定。' },
  examples: [
    { fn: 'DividerVertical', title: '竖向', description: 'vertical：工具条里把两组操作隔开，不给 length 时高度跟随父行（父行要有确定高度）；给 length（sm 12、md 16）时定长并在父行里垂直居中。' },
    { fn: 'DividerFixed', title: '定长竖线', description: '父行比线高时（顶栏、工具条）给 length，线定长并在行内垂直居中。' },
    { fn: 'DividerMeta', title: '元信息行', description: '一行里的时间、渠道、坐席用竖线隔开，比「·」更清楚地分成几段。' },
    { fn: 'DividerInCard', title: '卡片里的分组', description: '同一张卡片里的两组字段用一根线分开；卡片与卡片之间不画线。', wide: true },
  ],
  a11y: ['纯装饰，不进读屏树；分组的含义要靠标题或文字表达。'],
  dos: ['同一块内容里分组', '横竖两种：列表里横向，工具条里竖向', '竖向线的父行给定高（如 h-6）'],
  donts: ['每行之间都画线（用行距、ListBox 的间隔）', '用线分隔两个卡片或两块区域（用留白）', '自己写 h-px bg-border'],
  related: ['card', 'list'],
  en: {
    title: 'Divider',
    summary: 'A 1pt line in the border color that separates groups within one block of content; horizontal by default and filling the width, or vertical and filling the height. Separate blocks from each other with whitespace, not lines.',
    examples: {
      DividerUsage: { title: 'Usage', description: 'Horizontal: the parent sets the width and the line fills it; the spacing above and below comes from the parent’s gap.' },
      DividerVertical: { title: 'Vertical', description: 'vertical: separates two groups of actions in a toolbar; without length its height follows the parent row (which needs a definite height); with length (sm 12, md 16) it has a fixed height and is centered in the row.' },
      DividerFixed: { title: 'Fixed length', description: 'When the parent row is taller than the line (a title bar, a toolbar), pass length: the line has a fixed length and is centered in the row.' },
      DividerMeta: { title: 'Metadata row', description: 'Vertical lines separate the time, channel and agent in one row, splitting it into segments more clearly than “·”.' },
      DividerInCard: { title: 'Groups in a card', description: 'A single line separates two groups of fields in one card; don’t draw lines between cards.' },
    },
    a11y: ['Purely decorative and not in the screen reader tree; convey what a group means with a heading or text.'],
    dos: ['Group within one block of content', 'Two orientations: horizontal in lists, vertical in toolbars', 'Give a vertical line’s parent row a fixed height (such as h-6)'],
    donts: ['Draw a line between every row (use row spacing or ListBox’s gaps)', 'Separate two cards or two areas with a line (use whitespace)', 'Write h-px bg-border yourself'],
  },
}
