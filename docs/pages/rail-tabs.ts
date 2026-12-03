import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'rail-tabs',
  title: '图标页签 RailTabs',
  summary: '右栏最外侧切面板的竖向图标页签（Xcode 检查器、Zendesk 上下文栏）：每格图标 + 两三个字的短名，悬停提示是全称；受控 value + onChange，value 为 null 表示面板收起，collapsible 时再点当前项收起。',
  status: 'experimental',
  components: ['RailTabs', 'TouchNavigationBar', 'TouchTabBar'],
  usage: { fn: 'RailTabsUsage', title: '用法', description: '放进 60 宽的栏里（每格 52 × 46）；collapsible 时再点当前项 onChange(null)，面板收起后栏仍在、没有当前项。icon 可以是图标名，也可以是应用自己的 SVG 资源（按 token 着色）。' },
  examples: [
    { fn: 'RailTabsTouchNavigation', title: '手机底部导航', description: '当前页通过受控 value 驱动。底部点按切页，同时更新顶部标题。', wide: true },
    { fn: 'RailTabsFixed', title: '不可收起与横排', description: '不给 collapsible 时再点当前项不变；orientation="horizontal" 排成一行，方向键换成 ← →。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '整组只停一次：进组落在当前项（收起时落在第一项），再按离开这一组' },
    { keys: '↑ ↓（横排 ← →）', action: '切到相邻面板，到头回绕。鼠标点选后，方向键从刚点的项接着走' },
    { keys: 'Home / End', action: '到第一项 / 最后一项并切过去' },
    { keys: 'Space / Return', action: '按下聚焦的项：切过去；collapsible 时按当前项收起面板' },
  ],
  a11y: [
    '整组是一组页签（nsh/base Tabs，tablist + orientation），当前项读作 selected；面板收起时没有 selected 的项。accessibilityLabel 写这组切的是什么（「面板」）。',
    '每项的读屏名与悬停提示都是 label（全称），短名只是看的；图标是装饰。',
    '当前项换选中底、图标换强调色、短名换前景色，不改字重；不只靠底色区分。交互同左侧图标栏：平时深灰、悬停前景色、按下只把图标缩到 0.9。',
  ],
  dos: ['短名两三个字（英文、日文一个词），全称写进 label', '面板能收起时给 collapsible', '项的 testID 已有约定时用 itemTestID'],
  donts: ['当应用主导航（用 Sidebar）', '切同一区域里的视图（用 Segmented tabs）', '只放图标不给短名'],
  related: ['segmented', 'sidebar', 'tooltip'],
  en: {
    title: 'RailTabs',
    summary: 'Vertical icon tabs on the outer edge of a side panel that switch its panes (Xcode’s inspector, Zendesk’s context bar): each tab is an icon plus a two- or three-character short name, with the full name as its tooltip. Controlled value + onChange; a null value means the panel is collapsed, and with collapsible pressing the current tab collapses it.',
    examples: {
      RailTabsTouchNavigation: { title: 'Bottom navigation on a phone', description: 'Control the selected tab with value. Tapping a tab changes the page and updates the navigation title.' },
      RailTabsUsage: { title: 'Usage', description: 'Put it in a 60-wide column (each tab is 52 × 46); with collapsible, pressing the current tab calls onChange(null) and the rail stays with no current tab. icon is an icon name or the app’s own SVG asset (tinted by token).' },
      RailTabsFixed: { title: 'Not collapsible, and in a row', description: 'Without collapsible, pressing the current tab does nothing; orientation="horizontal" lays the tabs in a row and the arrow keys become ← →.' },
    },
    keyboard: [
      'The group is one Tab stop: entering lands on the current tab (the first when collapsed), pressing again leaves the group',
      'Switch to the adjacent pane, wrapping at the ends. After a click, arrow keys continue from the clicked tab.',
      'Go to the first / last tab and switch to it',
      'Press the focused tab: switch to it; with collapsible, the current tab collapses the panel',
    ],
    a11y: [
      'The group is a tab list (nsh/base Tabs, tablist + orientation) and the current tab is read as selected; while the panel is collapsed no tab is selected. accessibilityLabel says what the group switches (“Panels”).',
      'Each tab’s screen reader name and tooltip are its label (the full name); the short name is visual only and the icon is decorative.',
      'The current tab gets the selected fill, an accent-colored icon and foreground text, without changing weight, so it never relies on fill alone.',
    ],
    dos: ['Keep short names to two or three characters (one word in English or Japanese) and put the full name in label', 'Pass collapsible when the panel can collapse', 'Use itemTestID when the tabs already have test IDs'],
    donts: ['Use it as the app’s main navigation (use Sidebar)', 'Switch views within one area (use Segmented tabs)', 'Show icons without short names'],
  },
}
