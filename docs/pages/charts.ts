import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'charts',
  title: '图表 ColumnChart / BarList',
  summary: '看板里的两种只读图：ColumnChart 是按时间排的柱图（每小时、每天的量），BarList 是按类别排的横条（各档占比）。都有一条淡色底轨，指向时其余变淡。',
  status: 'experimental',
  components: ['ColumnChart', 'BarList'],
  usage: { fn: 'ColumnChartUsage', title: '柱图', description: '参照 Panelo dashboard-pages-16 的 Sprint hours。每格一条淡色底轨表示「满格」，柱子按量升起；整张图只用品牌色的深浅：到 current 那一格为止是实色，之后还没到的淡一档；current 那一格外加一圈环、标签加粗。图上方放一行读数（固定高度）：不指向时说最值得看的那一格（最忙的时段），onActiveChange 告诉你指向了哪一格，读数换成那一格。换数据时柱子从原高度过渡（原生变换，不触发布局）。', wide: true },
  examples: [
    { fn: 'ColumnChartDaily', title: '多格与全部强调', description: '格多了间距收窄、标签按 1 / 2 / 3 / 4 / 6 / 8 / 12 隔格标；emphasis="all" 时全部用品牌色（一个序列、没有「当前」时）。', wide: true },
    { fn: 'BarListUsage', title: '横条列表', description: '参照 Panelo dashboard-pages-16 的 Delivery。每行名称、底轨上的条、条末端的数值、行尾一列。数值总写在条外（前景色）：条里写字在各皮肤的品牌色上对比度保证不了，条右侧留了放数值的位置，到 100% 也放得下。tone：要强调的那一档 brand，其余 neutral，不好的档 warning / destructive。', wide: true },
  ],
  a11y: [
    '只读：ColumnChart 整张图是一个读屏元素，读「名称：第一格；第二格…」（每格用 describe 说）；BarList 每行一个读屏元素（「满意 30.8% 4」）。都不进键盘焦点。',
    '指向时其余格 / 行降到 40% 左右，150ms 淡出淡入；读数行占固定高度，换字不跳。',
    '柱子、条的长短用原生变换过渡 300ms（软落定）；减少动态效果时直接落位。',
  ],
  dos: ['图上方放一行固定高度的读数，说出最值得看的一格', '只有一格要强调时用 current（这个小时、今天）', '比例和数值由调用方算好、格式化好'],
  donts: ['柱图上叠第二根纵轴的折线（读的人要来回对两根轴，换成读数行里的数）', '用品牌色画所有类别（品牌色只给要强调的那一档）', '自己用 View 拼底轨或进度条当图'],
  related: ['stat-card', 'progress'],
  en: {
    title: 'ColumnChart / BarList',
    summary: 'Two read-only dashboard charts: ColumnChart for amounts over time (per hour, per day), BarList for shares across categories. Both sit on a faint solid track; pointing at one dims the rest.',
    examples: {
      ColumnChartUsage: { title: 'Column chart', description: 'After Panelo dashboard-pages-16’s Sprint hours. Each column has a faint track that stands for “full”, and the bar rises to its amount; columns up to the current one are solid brand and the ones after it (not reached yet) a lighter tint; the current column is in the brand color with a ring and a bold label. Put a line of readout above it, at a fixed height: when nothing is pointed at it names the column worth reading (the busiest hour); onActiveChange tells you which column is pointed at so the readout can switch to it. New data moves the bars from where they were (a native transform, no layout).' },
      ColumnChartDaily: { title: 'Many columns, all emphasized', description: 'With more columns the gaps narrow and labels thin out to every 1, 2, 3, 4, 6, 8 or 12; emphasis="all" puts every bar in the brand color (one series with no “current”).' },
      BarListUsage: { title: 'Bar list', description: 'After Panelo dashboard-pages-16’s Delivery. Each row has a name, a bar on a track, its value at the bar’s end and a trailing column. The value always sits outside the bar in the foreground color: text inside the bar cannot keep its contrast on every skin’s brand color, so the track leaves room on the right and the value fits even at 100%. tone: brand for the one to emphasize, neutral for the rest, warning / destructive for the bad ones.' },
    },
    a11y: [
      'Read-only: a ColumnChart is one screen-reader element reading “name: first column; second…” (each told by describe); each BarList row is one element (“Satisfied 30.8% 4”). Neither takes keyboard focus.',
      'Pointing dims the other columns or rows to about 40%, fading over 150ms; the readout line keeps its height, so changing text does not jump.',
      'Bars change length with a native transform over 300ms (soft settle); with reduced motion they jump into place.',
    ],
    dos: ['Put a fixed-height readout above the chart naming the column worth reading', 'Use current for the one column to emphasize (this hour, today)', 'Compute and format ratios and values in the caller'],
    donts: ['Overlay a second-axis line on a column chart (readers keep matching two axes; put the number in the readout instead)', 'Paint every category in the brand color (it is for the one to emphasize)', 'Build tracks or bars out of Views yourself'],
  },
}
