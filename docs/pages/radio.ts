import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'radio',
  title: '单选 Radio',
  summary: '在几个互斥项里选一个，全部选项一眼可见。RadioRow 放在库的 RadioGroup 里；「是 / 否」用 inline 横排，项需要说明时用整行。',
  status: 'stable',
  components: ['RadioGroup', 'RadioRow', 'RadioMark'],
  usage: { fn: 'RadioUsage', title: '用法' },
  examples: [
    { fn: 'RadioRows', title: '整行', description: '不加 inline 时整行可点、悬停有底，适合竖排的一组设置；禁用项降到 40% 且键盘跳过。', touch: '不加 inline 时整行可点，适合竖排的一组设置；禁用项降到 40%。' },
    { fn: 'RadioWithDescription', title: '带说明', description: 'children 换掉默认文字，放标题 + 一行说明；label 仍是读屏名。' },
    { fn: 'RadioMarkOnly', title: '只要圆点', description: 'RadioMark 只画圆点，给自绘的选择卡片、表格行里用；交互和读屏由外层负责。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '整组只停一次，落在已选项（没有就第一个可用项）' },
    { keys: '↑ ↓ / ← →', action: '在组内移动并选中，跳过禁用项，首尾循环' },
    { keys: 'Space', action: '选中聚焦项' },
  ],
  a11y: ['RadioGroup 的 accessibilityLabel 是组名（「分配方式」），读屏把组内各项读成一组 radio。', 'RadioRow 的 label 是读屏名，勾选态读作 checked。'],
  dos: ['放在 RadioGroup 里（方向键在组内走）', '「是 / 否」用横排', '默认选中最常用的一项'],
  donts: ['只有一个选项（用勾选）', '直接引 nsh/base 的 RadioGroup', '超过 5 项（用选择框）'],
  related: ['checkbox', 'segmented', 'select'],
  en: {
    title: 'Radio',
    summary: 'Picks one of a few mutually exclusive options, all visible at a glance. RadioRow goes in the library’s RadioGroup; use inline rows for “Yes / No”, and full rows when options need a description.',
    examples: {
      RadioUsage: { title: 'Usage' },
      RadioRows: { title: 'Full rows', description: 'Without inline, the whole row is pressable and gets a fill on hover, which suits a vertical group of settings; disabled options drop to 40% and the keyboard skips them.', touch: 'Without inline the whole row is tappable, for a vertical group of settings; disabled options drop to 40%.' },
      RadioWithDescription: { title: 'With a description', description: 'children replace the default text with a title plus a one-line description; label is still the screen reader name.' },
      RadioMarkOnly: { title: 'Mark only', description: 'RadioMark draws only the dot, for custom selection cards and table rows; the outer element handles interaction and screen readers.' },
    },
    keyboard: [
      'Stops once for the whole group, on the selected option (or the first enabled one if none)',
      'Move within the group and select, skipping disabled options and wrapping around',
      'Select the focused option',
    ],
    a11y: ['RadioGroup’s accessibilityLabel is the group name (“Assignment method”); screen readers read its options as one radio group.', 'RadioRow’s label is the screen reader name, and the selected state reads as checked.'],
    dos: ['Put rows in a RadioGroup (arrow keys move within it)', 'Lay out “Yes / No” horizontally', 'Select the most common option by default'],
    donts: ['Offer a single option (use a checkbox)', 'Import RadioGroup from nsh/base directly', 'Use more than 5 options (use a select)'],
  },
}
