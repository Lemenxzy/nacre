import type { ComponentDoc } from '../types'
export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'sidebar-status-entry',
  title: '侧栏状态入口 SidebarStatusEntry',
  summary: '侧栏里带状态的入口（电话）：展开时与导航项同形的 36 高一行，行尾是状态文字与一个常驻操作；收起时 36 见方图标叠状态点。按下原地长出 GrowMenu。',
  status: 'experimental',
  components: ['SidebarStatusEntry'],
  usage: { fn: 'SidebarStatusEntryUsage', title: '用法', description: 'trailing 写状态（离线 / 香港热线 · 在线 / 出错原因），action 放一个 IconButton xs 的常驻操作（在按钮之外，不嵌套）；menu 给了就像账号行一样原地长出菜单，勾选项写 keepOpen 选了不收。' },
  examples: [
    { fn: 'SidebarStatusEntryCollapsed', title: '侧栏收起时', description: '只剩图标，overlay 状态点压在右下角（同头像状态点）；菜单仍按 240 宽长出。leading 用计时代替图标（通话中），这时一般不给 menu、由 onPress 打开浮层。' },
  ],
  keyboard: [
    { keys: '↑ / ↓ / Home / End', action: '在可用项和底部收起行之间移动；End 可直接抵达收起行。' },
    { keys: 'Tab', action: '聚焦入口；行尾操作是下一个停靠点' },
    { keys: 'Space / Return', action: '打开菜单（或触发 onPress）' },
    { keys: 'Esc', action: '收起菜单，焦点回到入口' },
  ],
  a11y: ['label 必填，读作按钮，写上当前状态；展开态读作 expanded。', '行尾操作是独立按钮，自带读屏名，不嵌在入口里。', '状态点给 label，菜单底行的那份不挂 testID。'],
  dos: ['外观与侧栏导航项、账号行一致：窗口材质上平铺，不画卡片', '出错状态用 warning-text 的行尾文字', '勾选开关项写 keepOpen'],
  donts: ['在行里嵌套可点控件（用 action）', '为状态铺彩色实底'],
  related: ['sidebar', 'grow-menu'],
  en: {
    title: 'SidebarStatusEntry',
    summary: 'A sidebar entry that carries a status (phone): expanded it is a 36pt row shaped like a nav item, ending in status text and one persistent action; collapsed it is a 36pt icon with a status dot. Pressing it grows a GrowMenu in place.',
    examples: {
      SidebarStatusEntryUsage: { title: 'Usage', description: 'trailing shows the status (offline / HK line · Online / an error), action holds one persistent IconButton xs outside the button (never nested); with menu it grows a menu in place like the account row, and checkable toggles set keepOpen so the menu stays.' },
      SidebarStatusEntryCollapsed: { title: 'With the sidebar collapsed', description: 'Only the icon remains, with the overlay status dot at its bottom-right (like the avatar dot); the menu still opens 240 wide. leading replaces the icon with a timer (in a call), usually opening a popover via onPress instead of a menu.' },
    },
    keyboard: ['Up, Down, Home and End move between enabled items and the close row. End focuses the close row.', 'Focus the entry; the trailing action is the next stop', 'Open the menu (or run onPress)', 'Close the menu and return focus to the entry'],
    a11y: ['label is required, reads as a button and should include the current status; the open state reads as expanded.', 'The trailing action is its own button with its own name, not nested in the entry.', 'Give the status dot a label; the copy in the menu footer carries no testID.'],
    dos: ['Match sidebar nav items and the account row: flat on the window material, no card', 'Use warning-text trailing text for errors', 'Set keepOpen on checkable toggles'],
    donts: ['Nest interactive controls in the row (use action)', 'Paint solid status colors behind it'],
  },
}
