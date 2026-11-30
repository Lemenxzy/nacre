import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'checkbox',
  title: '勾选 Checkbox',
  summary: '多选与开关式确认，支持半选。框用 CheckBox，带说明文字、整行可点的用 CheckRow；回调统一 onChange(checked)。',
  status: 'stable',
  components: ['CheckBox', 'CheckRow', 'CheckMark'],
  usage: { fn: 'CheckboxUsage', title: '用法' },
  examples: [
    { fn: 'CheckboxStates', title: '状态', description: '选中、未选、半选（mixed）、禁用。CheckBox 只有框，label 只给读屏。' },
    { fn: 'CheckboxIndeterminate', title: '全选与半选', description: '父项按子项算：全选、全不选、部分选（mixed）；点父项全选或全清。' },
    { fn: 'CheckboxRows', title: '整行', description: 'CheckRow 整行可点，文字就是读屏名；适合设置项与筛选列表。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦' },
    { keys: 'Space', action: '切换勾选' },
  ],
  a11y: ['role 是 checkbox，勾选态读作 checked / unchecked / mixed。', 'CheckBox 的 label 必填（读屏名）；CheckRow 的文字即读屏名。', '禁用项不进 Tab 序列。'],
  dos: ['多选、或「确认后才生效」的设置用勾选', '一组相关项给全选父项（半选）'],
  donts: ['立即生效的开关用勾选（用 Switch）', '互斥选项用勾选（用 Radio）'],
  related: ['switch', 'radio'],
  en: {
    title: 'Checkbox',
    summary: 'Multiple selection and confirm-style toggles, with a mixed state. Use CheckBox for the box alone, and CheckRow for a fully clickable row with text; both call back with onChange(checked).',
    examples: {
      CheckboxUsage: { title: 'Usage' },
      CheckboxStates: { title: 'States', description: 'Checked, unchecked, mixed and disabled. CheckBox is only the box; its label is for screen readers only.' },
      CheckboxIndeterminate: { title: 'Select all and mixed', description: 'The parent follows its children: all checked, none checked, or some checked (mixed); clicking the parent checks or clears them all.' },
      CheckboxRows: { title: 'Full rows', description: 'The whole CheckRow is clickable, and its text is the screen reader name; good for settings and filter lists.' },
    },
    keyboard: ['Focus', 'Toggle the check'],
    a11y: ['The role is checkbox, and the state reads as checked / unchecked / mixed.', 'CheckBox requires label (the screen reader name); CheckRow’s text is its screen reader name.', 'Disabled items are not in the Tab order.'],
    dos: ['Use checkboxes for multiple selection, or settings that take effect only after confirming', 'Give a group of related items a select-all parent (mixed)'],
    donts: ['Use a checkbox for a toggle that takes effect immediately (use Switch)', 'Use checkboxes for mutually exclusive options (use Radio)'],
  },
}
