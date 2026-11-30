import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'select',
  title: '选择 Select',
  summary: '从一组选项里选一个。SelectMenu 管弹层与选项，SelectTrigger 是表单里的触发器；选项多于 10 个出搜索行（见组合框）。',
  status: 'stable',
  components: ['SelectTrigger', 'SelectMenu'],
  usage: { fn: 'SelectUsage', title: '用法' },
  examples: [
    { fn: 'SelectStates', title: '状态', description: '占位、出错（invalid）、禁用。出错时配 Field 给错误文字，不只靠红边。' },
    { fn: 'SelectSizes', title: '尺寸', description: '与 TextField、Button 同一套尺寸档，同一行的控件用同一档。' },
  ],
  keyboard: [
    { keys: 'Space / Return / ↓', action: '展开' },
    { keys: '↑ ↓', action: '在选项间移动' },
    { keys: 'Return', action: '选中并收起' },
    { keys: 'Esc', action: '收起，焦点回到触发器' },
  ],
  a11y: ['触发器的读屏名是「字段名：当前值」（「语言：简体中文」），展开态读作 expanded。', 'accessibilityLabel 必填，写字段名。'],
  dos: ['5–10 个互斥选项', '表单里配 Field 给标签与错误文字'],
  donts: ['2–5 个且都要一眼看到时用（用 Segmented）', '选项超过 10 个不给搜索（用组合框）'],
  related: ['combobox', 'segmented', 'field'],
  en: {
    title: 'Select',
    summary: 'Picks one option from a set. SelectMenu owns the popup and the options, SelectTrigger is the trigger in a form; more than 10 options get a search row (see Combobox).',
    examples: {
      SelectUsage: { title: 'Usage' },
      SelectStates: { title: 'States', description: 'Placeholder, invalid and disabled. Pair invalid with a Field that says what is wrong, not the red border alone.' },
      SelectSizes: { title: 'Sizes', description: 'The same size steps as TextField and Button; controls in one row share one step.' },
    },
    keyboard: ['Open', 'Move between options', 'Choose and close', 'Close; the focus goes back to the trigger'],
    a11y: ['The trigger reads as “field: value” (“Language: English”), and as expanded while open.', 'accessibilityLabel is required: the field’s name.'],
    dos: ['5–10 mutually exclusive options', 'In a form, pair it with a Field for the label and the error'],
    donts: ['Use it for 2–5 options that should all be visible at once (use Segmented)', 'Offer more than 10 options without search (use Combobox)'],
  },
}
