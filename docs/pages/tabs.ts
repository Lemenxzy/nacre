import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'tabs',
  title: '下划线页签 Tabs',
  summary: '切一块区域里几个大分区的一级导航（GitHub Primer UnderlineNav）：当前项前景色 + 底部 2pt 指示条，其余次要色；放不下的项收进末尾「更多 ⌄」菜单，当前项在溢出里时换到可见的最后一位，不横向滚动。受控 value + onChange。',
  touchSummary: '切一块区域里几个大分区的一级导航：栏高 44，当前项前景色 + 底部 3pt 品牌色指示条，其余次要色；放不下时整条横向滚动、右缘渐隐。受控 value + onChange。',
  status: 'experimental',
  components: ['Tabs', 'TabPanel'],
  usage: { fn: 'TabsUsage', title: '用法', description: '放在区域顶部，底部分隔线撑满根节点。通过 class 设置栏的左右内边距时，页签文字另有 8pt 内缩。桌面默认 sm 栏高 40pt，md 栏高 44pt，页签名称均用 body 字阶。「更多」在 sm 用 small，在 md 用 body。', wide: true, touch: '手机上栏高 44，项左右 12、点击区占满栏高，栏底一条发丝分隔线；sm 字 14，md 字 16。指示条 3pt 圆头、品牌色。' },
  examples: [
    { fn: 'TabsOverflow', title: '放不下时', description: '按顺序装，装不下的进「更多 ⌄」；从菜单里选中的项换到可见的最后一位，被挤下去的回到菜单。宽度变化时重新分配。', wide: true, touch: '手机上不收进「更多」：放不下时整条横向滚动，右缘渐隐，提示后面还有项。' },
    { fn: 'TabsWithPanels', title: '切换时保留草稿', description: '每个需要保留状态的页签配一个 TabPanel，名称与页签相同。active 只控制显隐。备注输入后切去资料、再回来，草稿还在。', wide: true },
  ],
  keyboard: [
    { keys: 'Tab', action: '整组只停一次：进组落在当前项；再按到「更多」，再按离开' },
    { keys: '← →', action: '在可见的项之间移动并直接切过去，到头回绕' },
    { keys: 'Home / End', action: '到第一项 / 最后一个可见项并切过去' },
    { keys: 'Space / Return', action: '在「更多」上：打开菜单，↑↓ 选、回车切过去' },
  ],
  a11y: [
    '整组是一组页签（nsh/base Tabs，tablist），当前项读作 selected；accessibilityLabel 写这组切的是什么（「客户资料分区」）。',
    '「更多」读作按钮，带展开态；菜单里是被收起的项。',
    'TabPanel 给当前内容页 tabpanel 角色与名称。切走的页及其子控件退出布局和读屏树；需要卸载时由调用方移除对应的 TabPanel。',
    '当前项靠颜色与指示条两种指示，字重不变，切换时别的项不挪动。',
  ],
  dos: ['一个区域只有一排，二级视图放进内容区首行（Segmented xs 或下拉）', '项名两到四个字', '在滚动区里吸顶时给根节点一个与面同色的底'],
  donts: ['两排页签叠在一起', '横向滚动放不下的项', '当值选择用（用 Segmented）'],
  related: ['segmented', 'rail-tabs', 'dropdown-menu'],
  en: {
    title: 'Tabs',
    summary: 'Top-level navigation between the large sections of one area (GitHub Primer UnderlineNav): the current tab in the foreground color with a 2pt indicator underneath, the others muted. Tabs that don’t fit go into a trailing “More ⌄” menu, and a current tab in the overflow swaps into the last visible place; it never scrolls sideways. Controlled value + onChange.',
    touchSummary: 'Primary navigation between a few large sections of an area: a 44 bar, the current item in the foreground color with a 3 pt brand-colored indicator, others secondary; when they don’t fit, the bar scrolls horizontally and fades at the right edge. Controlled value + onChange.',
    examples: {
      TabsUsage: { title: 'Usage', description: 'Place the bar at the top of the area. The bottom divider spans its width. Each label sits 8 pt inside its tab, in addition to any horizontal padding on the bar. On desktop the default sm bar is 40 pt tall and md is 44 pt. Tab labels use body text in both sizes. More uses small text in sm and body text in md.', touch: 'On phones the bar is 44 tall, items have 12 side padding and a full-height tap area, and a hairline runs along the bottom; sm uses 14 pt text, md 16 pt. The indicator is a 3 pt rounded bar in the brand color.' },
      TabsOverflow: { title: 'When tabs don’t fit', description: 'Tabs are packed in order and the rest go into “More ⌄”; a tab chosen from the menu swaps into the last visible place and the one it pushes out goes back into the menu. A width change redistributes them.', touch: 'On phones nothing moves into “More”: the bar scrolls horizontally and fades at the right edge to show there are more items.' },
      TabsWithPanels: { title: 'Keep a draft across tabs', description: 'Give each tab that should remember its state a TabPanel with the same name. The active prop controls visibility. Type a note, open Profile, and return to Notes to find the draft intact.' },
    },
    keyboard: [
      'The group is one Tab stop: entering lands on the current tab; Tab again reaches “More”, again leaves',
      'Move between the visible tabs and switch at once, wrapping at the ends',
      'Go to the first / last visible tab and switch to it',
      'On “More”: open the menu, ↑↓ to pick, Return to switch',
    ],
    a11y: [
      'The group is a tab list (nsh/base Tabs, tablist) and the current tab is read as selected; accessibilityLabel says what the group switches (“Customer sections”).',
      '“More” reads as a button with its expanded state; the menu holds the tabs that didn’t fit.',
      'TabPanel exposes the current content as a named tabpanel. Inactive panels and their descendants leave the layout and accessibility tree. Remove a TabPanel from the page when its content should unmount.',
      'The current tab is shown by color and the indicator; the weight never changes, so other tabs don’t move.',
    ],
    dos: ['Use a single row per area and put second-level views in the first row of the content (Segmented xs or a dropdown)', 'Keep names to a couple of words', 'Give the root a background matching the surface when it sticks in a scroll view'],
    donts: ['Stack two rows of tabs', 'Scroll tabs sideways when they don’t fit', 'Use it to pick a value (use Segmented)'],
  },
}
