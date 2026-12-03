import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'menu-content',
  title: '菜单内容 MenuContent',
  summary: '可嵌入的菜单内容：一列菜单行（项、组标题、分隔线、勾选项），放进 Popover 用。行、标识与勾和 GrowMenu 同一套，自带方向键、Home / End 与首字母跳转；closeOnSelect={false} 时选了不收，适合外观、主题色这类要连着试几个的菜单。',
  status: 'experimental',
  components: ['MenuContent'],
  usage: { fn: 'MenuContentUsage', title: '用法', description: '放进 Popover（flush：MenuContent 自带内缩）。onClose 把 Popover 的 open 设成 false，焦点由 Popover 交回触发器。项可带图标、快捷键、禁用、危险态；组标题显式写 type: "heading"。' },
  examples: [
    { fn: 'MenuContentCheckable', title: '勾选项，选了不收', description: 'closeOnSelect={false}：选一项只换勾，菜单留着，可以连着试；Esc、点外面、再点触发器才收起。勾在行尾，行首是图标或色点（swatch）。', touch: 'closeOnSelect={false}：选一项只换勾，菜单留着，可以连着选；点外面或再点触发器才收起。' },
    { fn: 'MenuContentValue', title: '按值打勾', description: '项给 value，MenuContent 给 value（多选给数组）：命中的打勾。默认选完收起。' },
  ],
  keyboard: [
    { keys: '↑ ↓', action: '在可点的行之间移动，到头回绕；还没有当前行时 ↓ 到第一行、↑ 到最后一行' },
    { keys: 'Home / End', action: '到第一行 / 最后一行' },
    { keys: '字母 / 数字', action: '跳到标签以它开头的下一行（连打拼前缀）' },
    { keys: 'Space / Return', action: '选中当前行；closeOnSelect 为 true 时随后收起' },
    { keys: 'Esc', action: '收起（由外面的 Popover 负责），焦点回到触发器' },
  ],
  a11y: [
    '整块的 role 是 menu；普通行读作 menuitem，可勾选的行读作 menuitemcheckbox 并带 checked。',
    '悬停与方向键共用一行淡品牌底，只有底色、不加内环（当前项本身就是焦点指示）；已选值保留行尾勾，危险项保留语义色。',
    '挂着时方向键与字母键归它：只放在浮层里，不铺在页面上。',
  ],
  dos: ['自绘菜单行从库入口取 MENU_CURRENT_ROW，行内文字配 MENU_CURRENT_TEXT', '放进 Popover 并加 flush', '要连着试的设置（外观、主题色）用 closeOnSelect={false}', '组标题显式写 heading', '危险项标红放最后'],
  donts: ['铺在页面上当列表（用 ListRow / 列表）', '按钮弹出的一列动作且没有别的需求（直接用 DropdownMenu）', '从固定选项里选一个表单值（用 SelectMenu / Combobox）', '右键菜单（用 openContextMenu）'],
  related: ['dropdown-menu', 'grow-menu', 'popover', 'select'],
  en: {
    title: 'MenuContent',
    summary: 'Embeddable menu content: a column of menu rows (items, group headings, separators, checkable items) to put inside a Popover. Rows, marks and checks are the same as GrowMenu’s, with the arrow keys, Home / End and typeahead built in; with closeOnSelect={false} choosing keeps the menu open, for menus such as appearance and accent color where people try several in a row.',
    examples: {
      MenuContentUsage: { title: 'Usage', description: 'Put it in a Popover (flush: MenuContent has its own inset). onClose sets the Popover’s open to false and the Popover returns focus to the trigger. Items can carry an icon, a shortcut, a disabled or destructive state; group headings are written explicitly as type: "heading".' },
      MenuContentCheckable: { title: 'Checkable items that keep the menu open', description: 'closeOnSelect={false}: choosing only moves the check and the menu stays open so people can try several; Escape, a press outside or the trigger closes it. The check sits at the end of the row; the start shows an icon or a color swatch.', touch: 'closeOnSelect={false}: choosing an item only moves the check and the menu stays open for more; tap outside or the trigger again to close it.' },
      MenuContentValue: { title: 'Checking by value', description: 'Give items a value and MenuContent a value (an array for several): matching items are checked. It closes after a choice by default.' },
    },
    keyboard: [
      'Move between choosable rows, wrapping at the ends; with no current row Down goes to the first and Up to the last',
      'Go to the first / last row',
      'Jump to the next row whose label starts with it (keep typing to extend the prefix)',
      'Choose the current row; closes afterwards when closeOnSelect is true',
      'Close (the surrounding Popover handles it) and return focus to the trigger',
    ],
    a11y: [
      'The block’s role is menu; plain rows read as menuitem, checkable rows as menuitemcheckbox with their checked state.',
      'The pointer and arrow keys move a single soft brand-tinted fill, with no inset ring (the current item is itself the focus indicator). The checked item keeps its checkmark and destructive actions keep their color.',
      'While mounted it owns the arrow and letter keys: use it only inside a floating surface, never laid out on a page.',
    ],
    dos: ['For a custom menu row, import MENU_CURRENT_ROW and MENU_CURRENT_TEXT from the package entry point', 'Put it in a Popover with flush', 'Use closeOnSelect={false} for settings people try in a row (appearance, accent color)', 'Set heading explicitly for group titles', 'Put destructive items last, in red'],
    donts: ['Lay it out on a page as a list (use ListRow / lists)', 'A plain column of actions from a button (use DropdownMenu)', 'Picking one form value from fixed options (use SelectMenu / Combobox)', 'Context menus (use openContextMenu)'],
  },
}
