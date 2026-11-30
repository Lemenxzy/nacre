import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'field',
  title: '表单字段 Field',
  summary: '标签、必填星号、说明、错误文字的统一容器，全应用的表单只用它排。竖排用在对话框与右栏，横排用在设置页。',
  status: 'stable',
  components: ['Field'],
  usage: { fn: 'FieldUsage', title: '用法' },
  examples: [
    { fn: 'FieldVertical', title: '竖排：说明与错误', description: '标签在上；description 写在控件下方，有 error 时被替换成警示图标 + 红字。required 在标签前加红星。' },
    { fn: 'FieldAction', title: '标签旁的操作', description: 'action 放字段级操作（「AI 填写」），只在竖排显示；size="sm" 用在右栏与浮层（标签 11pt）。' },
    { fn: 'FieldHorizontal', title: '横排', description: 'labelWidth="flex" 时长标签换行，开关贴右。默认标签在左定宽（默认 96），设置页一行一项；说明与错误落在控件列下方。' },
  ],
  a11y: [
    'NSH 没有 label-for：控件自己的 accessibilityLabel 要写成和标签同一句。',
    '错误文字带警示图标，不只靠控件红边表示出错；控件同时传 invalid。',
  ],
  dos: ['错误文字写怎么改（「请填写转派原因」）', '必填用星号，不写「（必填）」', '控件的 accessibilityLabel 与标签一致'],
  donts: ['把说明写进占位符', '同一个表单里混用竖排与横排', '在 Field 外面手写标签与错误文字'],
  related: ['text-field', 'select', 'switch'],
  en: {
    title: 'Field',
    summary: 'One container for the label, required asterisk, description and error text; every form in the app is laid out with it. Vertical in dialogs and the right panel, horizontal on settings pages.',
    examples: {
      FieldUsage: { title: 'Usage' },
      FieldVertical: { title: 'Vertical: description and error', description: 'The label sits on top; description goes below the control and is replaced by a warning icon and red text when there is an error. required adds a red asterisk before the label.' },
      FieldAction: { title: 'Action next to the label', description: 'action holds a field-level action (“Fill with AI”) and only shows in the vertical layout; size="sm" is for the right panel and popovers (11pt label).' },
      FieldHorizontal: { title: 'Horizontal', description: 'Set labelWidth="flex" for a wrapping label and a trailing switch. Fixed-width labels default to 96pt and align help with the control.' },
    },
    a11y: [
      'NSH has no label-for: give the control an accessibilityLabel that matches the label.',
      'Error text carries a warning icon, so errors aren’t shown by the control’s red border alone; also pass invalid to the control.',
    ],
    dos: ['Say how to fix it in the error (“Enter a reason for reassigning”)', 'Mark required fields with an asterisk, not “(required)”', 'Match the control’s accessibilityLabel to the label'],
    donts: ['Put the description in the placeholder', 'Mix vertical and horizontal layouts in one form', 'Hand-write labels and error text outside Field'],
  },
}
