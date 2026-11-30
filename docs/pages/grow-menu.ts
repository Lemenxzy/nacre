import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'grow-menu',
  title: '账号菜单 GrowMenu',
  summary: '入口原地弹出的菜单：在侧栏底部的账号行位置向上弹出一块面板，底行（GrowMenuFooter）与触发行同位同内容；直接出现、收起淡出，不变形。项可带状态点、图标、字块与子菜单。',
  status: 'experimental',
  components: ['GrowMenu', 'GrowMenuFooter', 'MenuMark'],
  usage: { fn: 'GrowMenuUsage', title: '用法', description: 'left / bottom / width 定面板在窗口里的位置与宽，底边对齐触发行；footer 与触发行同一个内容。' },
  examples: [
    { fn: 'GrowMenuCollapsed', title: '侧栏收起时', description: '侧栏只剩图标时面板仍用菜单的宽（不跟着触发钮变窄）；MenuMark 负责行首的图标、状态点、色块或文字，示例里用 mark 显示语言，footer 的副行用 subtitleTone="warning" 提示连接中断。' },
  ],
  keyboard: [
    { keys: '↑ ↓', action: '依次经过可操作项和底部收起行，到头回绕，跳过禁用项；子菜单开着时在子菜单里走' },
    { keys: 'Home / End', action: '到首个可操作项 / 底部收起行' },
    { keys: 'Space / Return', action: '选中当前行；带子菜单的行在桌面上打开右侧子菜单并进第一项，手机上原地展开' },
    { keys: '→ / ←', action: '→ 打开右侧子菜单并进第一项；← 收起子菜单、焦点回父行（桌面）' },
    { keys: 'Esc', action: '子菜单开着时只收子菜单、焦点回父行；否则收起整个菜单，焦点回到入口（returnFocus）' },
  ],
  a11y: [
    'MenuMark 绘制行首标记，菜单项提供读屏名称。',
    '面板的 role 是 menu；勾选项读作 checked，带子菜单的行读作 expanded / collapsed；右侧子菜单也是 menu，读屏名是父行文字。',
    'GrowMenuFooter 是按钮，读屏名默认是 title，可用 accessibilityLabel 换掉。',
    '一定要给 returnFocus：收起后键盘焦点回到入口（WCAG 2.4.3）。',
  ],
  dos: ['关闭后焦点回到入口（returnFocus）', '组标题显式写 heading；长说明（出错原因）也写成 heading，放不下会折行', '同一时间只展开一个子菜单（组件已保证）', '连着勾几项的开关项写 keepOpen，选了不收'],
  donts: ['用于普通下拉（用 DropdownMenu）', '入口下方没有地方时用（面板只会向上长）'],
  related: ['dropdown-menu', 'sidebar', 'avatar'],
  en: {
    title: 'GrowMenu',
    summary: 'A menu that opens in place: a panel rises from the account row at the bottom of the sidebar, its bottom row (GrowMenuFooter) sitting exactly over the trigger row with the same content; it appears at once and fades out on close, without morphing. Items can carry a presence dot, an icon, a text mark and a submenu.',
    examples: {
      GrowMenuUsage: { title: 'Usage', description: 'left / bottom / width place and size the panel in the window, with its bottom edge aligned to the trigger row; footer shows the same content as the trigger row.' },
      GrowMenuCollapsed: { title: 'With the sidebar collapsed', description: 'When the sidebar shows icons only, the panel keeps the menu width (it does not shrink to the trigger button); MenuMark renders the leading icon, presence dot, swatch or text mark. The submenu items use a text mark for each language, and the footer’s second line uses subtitleTone="warning" to flag a lost connection.' },
    },
    keyboard: [
      'Move through available menu items and the footer, wrapping at the ends and skipping disabled items; while a submenu is open, move through the submenu',
      'Go to the first available item or the footer',
      'Choose the current row; on the desktops a row with a submenu opens it at its right and moves into its first item, on phones it expands in place',
      'Right opens the submenu at the row and moves into its first item; Left closes it and returns focus to its row (desktops)',
      'With a submenu open, close only the submenu and return focus to its row; otherwise close the menu and return focus to the entry point (returnFocus)',
    ],
    a11y: [
      'MenuMark draws the leading presence dot, icon, color swatch or language mark. The menu item supplies its accessible name.',
      'The panel’s role is menu; checked items read as checked, rows with a submenu read as expanded / collapsed, and the submenu beside it is a menu named after its row.',
      'GrowMenuFooter is a button whose screen reader name defaults to title; override it with accessibilityLabel.',
      'Always pass returnFocus: after closing, keyboard focus returns to the entry point (WCAG 2.4.3).',
    ],
    dos: ['Return focus to the entry point on close (returnFocus)', 'Set heading explicitly for group titles; longer notes (error reasons) are headings too and wrap', 'Expand only one submenu at a time (the component enforces this)', 'Set keepOpen on toggles people tick several of in a row'],
    donts: ['Use it as a regular dropdown (use DropdownMenu)', 'Use it when there is no room above the entry point (the panel only grows upward)'],
  },
}
