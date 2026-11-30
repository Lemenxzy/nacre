import type { ComponentDoc } from '../types'
export const doc: ComponentDoc = {
  kind: 'component', key: 'grow-menu-trigger', title: '状态菜单触发行 GrowMenuTrigger', summary: '自定义状态点、计时与箭头，与菜单收起行共用内容。', status: 'experimental', components: ['GrowMenuTrigger'],
  usage: { fn: 'GrowMenuTriggerUsage', title: '用法', description: '收起行保留 28pt 点击高度。键盘焦点距行的左右各 6pt，上下各 4pt，文字与菜单项的起始位置对齐。' }, examples: [],
  keyboard: [{ keys: 'Tab', action: '聚焦入口' }, { keys: 'Space / Return', action: '触发动作' }],
  a11y: ['label 必填，读作按钮；焦点有可见指示。'],
  dos: ['保留业务读屏名', '按下只换底色，不缩放'], donts: ['嵌套可点控件'],
  en: { title: 'GrowMenuTrigger', summary: 'Custom status content shared by a trigger and its menu footer.', examples: { GrowMenuTriggerUsage: { title: 'Usage', description: 'The footer has a 28pt hit area. Its focus indicator sits 6pt inside each side and 4pt from the top and bottom. The text aligns with the menu items.' } }, keyboard: ['Focus the entry', 'Activate'], a11y: ['Required label names the button; focus has a visible indicator.'], dos: ['Keep the accessible name', 'Change color on press without scaling'], donts: ['Nest interactive controls'] },
}
