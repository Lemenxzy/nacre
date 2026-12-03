import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'dropdown-menu',
  title: '下拉菜单 DropdownMenu',
  summary: '按钮触发的一组动作。菜单项（MenuEntry）用 type 区分 item / heading / separator，可带图标、快捷键、勾选、禁用、危险项；选完即收起。',
  status: 'stable',
  components: ['DropdownMenu', 'LongPressMenu', 'ContextMenuHost'],
  usage: { fn: 'DropdownMenuUsage', title: '用法', description: '最常见的是表格行尾、卡片角上的「更多」：IconButton 触发，开着时收起它的悬停提示（tooltip={open() ? null : undefined}）。', touch: '最常见的是卡片角上的「更多」：IconButton 触发，点按展开，选完收起。' },
  examples: [
    { fn: 'DropdownMenuEntries', title: '菜单项', description: 'heading 组标题、icon 图标、shortcut 行尾快捷键、checked 勾选、disabled 禁用、separator 分隔线、destructive 危险项（放最后）。', touch: '手机上菜单行 44 高、不显示 shortcut；图标、勾选、禁用、分隔线与危险项同桌面。' },
    { fn: 'DropdownMenuConditional', title: '条件项', description: 'items 每次打开时取值；按权限出现的项写成 `cond && { … }`，假值自动跳过。' },
    { fn: 'DropdownMenuLongPress', title: '长按菜单', description: 'LongPressMenu：手机上长按内容弹菜单（触控端的右键菜单），整屏压暗、按住的内容原地留亮，菜单贴着它弹出；菜单项与 DropdownMenu 同一份 MenuEntry。桌面原样渲染内容，菜单走右键。内容里有自己接点按的视图时，children 写成函数，把 openMenu 交给那个视图的 onLongPress。', touch: '长按卡片弹出菜单，点蒙层收起；点按仍交给内容自己。' },
    { fn: 'ContextMenuUsage', title: '右键菜单', description: 'openContextMenu(items, e.pagePosition)：右键位置弹出，同 DropdownMenu 的面、行、快捷键列与键盘；左上角贴着指针往右下展开，放不下翻到另一侧。应用根挂一次 ContextMenuHost（和 ToastHost 一样）。右键里的「删除」用 confirmAt(e.pagePosition, …) 在原处弹气泡确认，不弹系统确认框（ADR 0033）。', touch: '手机没有右键：长按用 LongPressMenu。' },
    { fn: 'DropdownMenuHover', title: '悬停展开', description: 'openOnHover：指针停在触发器上 150ms 也展开，用在表格行尾这类密集的「更多」。', touch: '手机没有悬停：openOnHover 不起作用，点按触发器展开；菜单行 44 高，不显示快捷键。' },
  ],
  keyboard: [
    { keys: 'Space / Return', action: '在触发器上：展开；在菜单项上：选中并收起' },
    { keys: '↑ ↓', action: '在可选的项之间移动（跳过组标题、分隔线与禁用项）' },
    { keys: 'Home / End', action: '到第一项 / 最后一项' },
    { keys: '字母键', action: '跳到以该字母开头的项' },
    { keys: 'Esc', action: '收起，焦点回到触发器' },
  ],
  a11y: [
    '触发器传 expanded，读屏会说「已展开 / 已收起」；只有图标的触发器用 IconButton，label 写动作（「行操作」）。',
    '勾选项读作 checked；没有 onSelect 的普通项读作禁用。',
    '组标题必须显式写 type: \'heading\'，读屏与键盘都跳过它。',
  ],
  dos: ['危险项标红（destructive）放最后，前面加分隔线', '组标题显式写 heading', '快捷键写在 shortcut，不拼进 label'],
  donts: ['用来选值（用 Select）', '右键菜单用系统 Menu.popup（用 openContextMenu，同一套面与行）', '只有一两项时还收进菜单（直接放按钮）'],
  related: ['select', 'grow-menu', 'icon-button', 'button'],
  en: {
    title: 'DropdownMenu',
    summary: 'A set of actions opened from a button. Menu entries (MenuEntry) use type to tell item / heading / separator apart, and can carry an icon, a shortcut, a checkmark, a disabled state or a destructive style; the menu closes once an item is chosen.',
    examples: {
      DropdownMenuUsage: { title: 'Usage', description: 'The most common case is the “More” at the end of a table row or the corner of a card: an IconButton triggers it, and its tooltip is hidden while the menu is open (tooltip={open() ? null : undefined}).', touch: 'The common case is “More” in a card corner: an IconButton opens it on tap and it closes after a choice.' },
      DropdownMenuEntries: { title: 'Entries', description: 'heading for group titles, icon, shortcut at the end of the row, checked for a checkmark, disabled, separator for a divider, and destructive for dangerous items (placed last).', touch: 'On phones rows are 44 tall and shortcut is hidden; icons, checks, disabled items, separators and destructive items work as on desktop.' },
      DropdownMenuConditional: { title: 'Conditional items', description: 'items is evaluated each time the menu opens; write permission-gated items as `cond && { … }`, and falsy values are skipped.' },
      DropdownMenuLongPress: { title: 'Long-press menu', description: 'LongPressMenu: on phones a long press on content opens a menu (the touch counterpart of a context menu); the screen dims, the pressed content stays lit in place and the menu appears next to it. Entries are the same MenuEntry as DropdownMenu. On desktop the content renders as is and the menu comes from right-click. When the content has its own pressable view, pass children as a function and hand openMenu to that view\'s onLongPress.', touch: 'Long-press the card to open the menu; tap the scrim to close it. Taps still go to the content.' },
      ContextMenuUsage: { title: 'Context menu', description: 'openContextMenu(items, e.pagePosition): opens at the right-click, with the same surface, rows, shortcut column and keyboard as DropdownMenu; its top-left corner sits at the pointer and it flips when there is no room. Mount ContextMenuHost once at the app root (like ToastHost). For “Delete” in a context menu, confirmAt(e.pagePosition, …) shows an inline confirmation at the same spot instead of a system dialog (ADR 0033).', touch: 'Phones have no right-click: use LongPressMenu for long presses.' },
      DropdownMenuHover: { title: 'Open on hover', description: 'openOnHover: the menu also opens when the pointer rests on the trigger for 150ms, for dense “More” buttons such as at the end of table rows.', touch: 'Phones have no hover: openOnHover does nothing and a tap opens the menu; rows are 44 tall and shortcuts are hidden.' },
    },
    keyboard: [
      'On the trigger: open; on an item: choose it and close',
      'Move between selectable items (skipping headings, separators and disabled items)',
      'Go to the first / last item',
      'Jump to the item starting with that letter',
      'Close and return focus to the trigger',
    ],
    a11y: [
      'The trigger passes expanded, read as expanded / collapsed; an icon-only trigger is an IconButton whose label names the action (“Row actions”).',
      'Checked items read as checked; plain items without onSelect read as disabled.',
      'Group titles must set type: \'heading\' explicitly; screen readers and the keyboard both skip them.',
    ],
    dos: ['Mark dangerous items red (destructive), put them last and add a separator before them', 'Set heading explicitly for group titles', 'Put shortcuts in shortcut, not in the label'],
    donts: ['Use it to pick a value (use Select)', 'Use the system Menu.popup for a context menu (use openContextMenu: the same surface and rows)', 'Tuck one or two actions into a menu (show them as buttons)'],
  },
}
