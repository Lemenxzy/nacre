import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component', key: 'call-status-card', title: '软电话 · 热线通话卡与来电表头 CallStatusCard',
  summary: '侧栏热线卡与来电、拨号弹框表头。振铃短暂染底，接通后用中性卡面，表头与弹框共用表面。',
  status: 'experimental', components: ['CallStatusCard', 'CallPanelHeader'],
  usage: { fn: 'CallStatusCardUsage', title: '热线状态', description: '切换下线、待机、振铃、接通，或点接听和挂断。线路与操作固定在首行，通话内容在下方。' },
  examples: [{ fn: 'CallPanelHeaderExample', title: '来电与拨号表头', description: '来电显示标题和热线，拨号面板可显示外显号码与关闭按钮。标题沿用弹框表面。' }],
  keyboard: [{ keys: 'Tab', action: '移动到卡内下一个操作' }],
  a11y: ['状态由文案、图标和可用操作共同表达。', '给热线卡提供读屏名，关闭和通话操作各有自己的名称。'],
  dos: ['业务负责拨号、接听、挂断和计时', '在 headerEnd 放拨号盘和坐席开关'], donts: ['给接通状态或弹框表头铺整块品牌色'],
  related: ['card', 'sidebar-status-entry', 'toolbar-button', 'popover'],
  en: {
    title: 'Softphone and CallStatusCard', summary: 'A sidebar hotline card and a header for incoming calls and dialing panels. Only ringing tints the card. A connected call and the panel title use neutral surfaces.',
    examples: {
      CallStatusCardUsage: { title: 'Hotline states', description: 'Switch between offline, idle, ringing and connected. Answer or end the call using the card actions.' },
      CallPanelHeaderExample: { title: 'Incoming and dialing headers', description: 'Show a title and hotline for incoming calls, or a caller ID and close action on the dialer. The header shares the panel surface.' },
    },
    keyboard: ['Move to the next action in the card'], a11y: ['Use text, icons and actions to convey call state.', 'Give the card and each action an accessible name.'],
    dos: ['Handle call events and timekeeping in the application', 'Place dialer and seat controls in headerEnd'], donts: ['Use a full brand fill for a connected call or panel header'],
  },
}
