import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'time-field',
  title: '时间输入 TimeField',
  summary: '以 24 小时制分段编辑小时和分钟。用于免打扰时段和日期筛选。',
  status: 'experimental',
  components: ['TimeField'],
  usage: { fn: 'TimeFieldUsage', title: '用法' },
  examples: [{ fn: 'TimeFieldDisabled', title: '禁用', description: '保留当前时间，跳过键盘焦点。', touch: '保留当前时间，置灰不可编辑。' }],
  keyboard: [{ keys: '← / →', action: '选择小时或分钟' }, { keys: '↑ / ↓', action: '调整当前段的值' }],
  a11y: ['用 accessibilityLabel 区分开始和结束时间。整个字段显示焦点环，正在编辑的段显示淡底和内描边。'],
  dos: ['在 onChange 中写回 HH:mm 值'],
  donts: ['用分钟输入代替只允许整点的选择菜单'],
  related: ['select', 'filter'],
  en: {
    title: 'TimeField',
    summary: 'Edit hours and minutes in 24-hour time. Used for quiet hours and date filters.',
    examples: { TimeFieldUsage: { title: 'Usage' }, TimeFieldDisabled: { title: 'Disabled', description: 'Keeps the current value and skips keyboard focus.', touch: 'Keeps the current time, dimmed and not editable.' } },
    keyboard: ['Select the hour or minute segment', 'Adjust the selected segment'],
    a11y: ['Use accessibilityLabel to distinguish start and end times. The ring surrounds the field and a soft fill and inset stroke mark the active segment.'],
    dos: ['Write the HH:mm value back in onChange'],
    donts: ['Use a minute field when only whole hours are available'],
  },
}
