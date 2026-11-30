import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'stat-card',
  title: '指标卡 StatCard',
  summary: '看板上的一项指标：标题、数值、环比、分隔线下的副指标；可点可选中（点卡切换趋势图的指标）。放在 plane 上。',
  status: 'stable',
  components: ['StatCard'],
  usage: { fn: 'StatCardUsage', title: '用法', wide: true },
  examples: [
    { fn: 'StatCardDetail', title: '说明与副指标', description: 'help 在标题旁放问号说明；delta 的 label 由调用方格式化，trend 是方向、tone 是好坏（越低越好的指标由调用方反过来）；extra 是分隔线下的副指标，也可以带 help。', wide: true },
    { fn: 'StatCardSelectable', title: '可点与选中', description: '给 onPress 就是按钮：悬停加淡描边、按下描边再深一档（不缩放），当前项 selected 加 1pt foreground 描边。', wide: true, touch: '给 onPress 就是按钮：按下描边加深（不缩放），当前项 selected 加 1pt foreground 描边。' },
    { fn: 'StatCardStates', title: '空值与加载', description: 'muted 把值降成占位色，note 写原因；value 不给时数值处是骨架。icon 给每张卡一个视觉锚点，这时环比方向改为数字旁的小箭头。', wide: true },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦到可点的卡（有 onPress 时）与说明问号' },
    { keys: 'Space / Return', action: '按下卡片（切换选中）' },
  ],
  a11y: [
    '读屏名是「标题 数值」；可点时 role 是 button，selected 报选中态。',
    '环比只靠颜色时读不出好坏：delta 的 label 要写全方向与幅度（「较昨日 +5.0%」）。',
  ],
  dos: ['放在 plane 上', '环比的好坏由指标方向决定（tone）', '一行的卡用同样的结构（都有或都没有副指标）'],
  donts: ['在白底上直接放', '在卡里放大段文字或图表（迷你图用 viz）'],
  related: ['card', 'skeleton', 'tooltip'],
  en: {
    title: 'StatCard',
    summary: 'One metric on a dashboard: title, value, change, and secondary metrics below a divider. It can be pressable and selected (press a card to switch the trend chart’s metric). Place it on plane.',
    examples: {
      StatCardUsage: { title: 'Usage' },
      StatCardDetail: { title: 'Help and secondary metrics', description: 'help puts a question-mark explanation next to the title; the caller formats delta’s label, trend is the direction and tone is good or bad (the caller flips it for lower-is-better metrics); extra holds the secondary metrics below the divider, which can also carry help.' },
      StatCardSelectable: { title: 'Pressable and selected', description: 'With onPress the card is a button: a faint border on hover, a slightly stronger border on press (no scaling), and a 1pt foreground border on the selected card.', touch: 'With onPress it is a button: the outline darkens on press (no scaling), and the selected card gets a 1 pt foreground outline.' },
      StatCardStates: { title: 'Empty and loading', description: 'muted dims the value to the placeholder color, and note gives the reason; without value, the number area is a skeleton. icon gives each card a visual anchor, and the change direction becomes a small arrow next to the number.' },
    },
    keyboard: ['Focus a pressable card (with onPress) and the help question mark', 'Press the card (toggle selection)'],
    a11y: [
      'The accessible name is “title value”; a pressable card has role button, and selected announces the selected state.',
      'Color alone doesn’t say whether a change is good: write the full direction and amount in delta’s label (“+5.0% vs. yesterday”).',
    ],
    dos: ['Place it on plane', 'Let the metric’s direction decide whether a change is good (tone)', 'Give cards in a row the same structure (all with or all without secondary metrics)'],
    donts: ['Place it directly on a white background', 'Put long text or charts in the card (use viz for sparklines)'],
  },
}
