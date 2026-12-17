import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'command-palette',
  title: '命令面板 CommandPalette',
  summary: '⌘K 打开的模态搜索框 + 分组命令列表：按标签与关键词过滤、行尾显示快捷键、没有命中时说一句话；配一个长得像搜索框的入口按钮 CommandTrigger。命令从哪来、执行什么留在应用。',
  status: 'experimental',
  components: ['CommandPalette', 'CommandTrigger'],
  usage: { fn: 'CommandPaletteUsage', title: '用法', description: 'CommandTrigger 放在标题栏中间，按下打开；CommandPalette 受控（open + onClose），items 给 id、label、group、keywords、shortcut，onSelect 回传选中的那一项（应用可在项上带执行函数）。选完先收起、焦点归位，再回调。' },
  examples: [
    { fn: 'CommandPaletteLong', title: '命令多到要滚动', description: '列表限高 360，超出就在面板里滚；会滚时行尾给覆盖式滚动条让出 10，快捷键不被压住。' },
    { fn: 'CommandPaletteQuery', title: '外部搜索与高亮预览', description: '输入 C001 可以按编号找到林嘉怡，高亮后显示预览。shouldFilter={false} 与 cmdk 的手动过滤约定一致：来源决定命中与排序，面板不再过滤。不同于 cmdk 的组合式列表，这里用 NSH 原生键盘导航；renderItem 可换行内容，renderPreview 展示高亮项，预览里的操作可调用 select 选中该项。异步来源用 loading 表示等待，resolveSelection 返回最终项才关闭，返回 null 或等待时换词不会执行旧项。参照：https://github.com/dip/cmdk#parts-and-styling' },
  ],
  keyboard: [
    { keys: '↑ ↓', action: '在命令之间移动当前行，跳过禁用项、到头回绕' },
    { keys: 'Return', action: '执行当前行：先收起，再回调 onSelect' },
    { keys: 'Esc', action: '有搜索词时先清空；搜索词为空时关闭，焦点回到打开前的位置（或 returnFocus）' },
    { keys: 'Tab', action: '只在面板里转（模态）' },
  ],
  a11y: [
    '面板是模态对话框：开着时读屏与 Tab 只在面板里，关闭后焦点回到打开前有焦点的视图；给了 returnFocus 就回到它。',
    '列表读作 listbox，当前行随方向键宣读；accessibilityLabel 同时是面板与搜索框的读屏名。',
    'CommandTrigger 是按钮，不是输入框：读屏名默认是 label，标题栏里建议写成「命令面板」。',
  ],
  dos: ['命令的快捷键在 items 里写出来（只显示，绑定由应用做）', '给同义词、英文名写 keywords', '入口用 CommandTrigger，快捷键在键帽上', '需要焦点回到入口时传 returnFocus'],
  donts: ['在面板里放表单或多步流程（用 Dialog）', '用它从固定选项里选一个表单值（用 Combobox）', '把执行逻辑塞进组件（onSelect 拿回选中的项去执行）'],
  related: ['dialog', 'combobox', 'search-field', 'kbd'],
  en: {
    title: 'CommandPalette',
    summary: 'A modal search field over grouped commands, opened with ⌘K: it filters by label and keywords, shows each command’s shortcut at the end of its row and says so when nothing matches; CommandTrigger is the entry point that looks like a search field. Where the commands come from and what they do stay in the app.',
    examples: {
      CommandPaletteUsage: { title: 'Usage', description: 'Put CommandTrigger in the middle of the title bar; pressing it opens the palette. CommandPalette is controlled (open + onClose); items carry an id, label, group, keywords and shortcut, and onSelect gets the chosen item back (the app can carry its run function on it). Choosing closes it and returns focus first, then calls back.' },
      CommandPaletteLong: { title: 'Enough commands to scroll', description: 'The list is capped at 360pt and scrolls inside the palette; while it scrolls, rows leave 10pt at the end for the overlay scrollbar so the shortcuts stay clear of it.' },
      CommandPaletteQuery: { title: 'External search and highlighted preview', description: 'Type C001 to find Lin Jiayi by ID and preview the highlighted result. As in cmdk, shouldFilter={false} leaves matching and ordering to the source. Instead of cmdk’s composable list, NSH handles keyboard navigation; renderItem customizes rows and renderPreview shows the highlighted item and supplies a select callback for opening it. Use loading while fetching; resolveSelection can return a final item or null to stay open. A query change discards pending selections. Reference: https://github.com/dip/cmdk#parts-and-styling' },
    },
    keyboard: [
      'Move the current row between commands, skipping disabled ones and wrapping at the ends',
      'Run the current row: closes first, then calls onSelect',
      'Clears the query first; with an empty query closes and returns focus to where it was before opening (or returnFocus)',
      'Stays inside the palette (modal)',
    ],
    a11y: [
      'The palette is a modal dialog: while open, screen readers and Tab stay inside it, and on close focus returns to the view focused before opening, or to returnFocus when given.',
      'The list reads as a listbox, announcing the current row as the arrow keys move it; accessibilityLabel names both the palette and its search field.',
      'CommandTrigger is a button, not a text field: its screen reader name defaults to label; in the title bar, name it “Command palette”.',
    ],
    dos: ['Write each command’s shortcut in items (shown only; the app binds it)', 'Add synonyms and English names as keywords', 'Use CommandTrigger as the entry point, with the shortcut on its keycap', 'Pass returnFocus when focus should go back to the entry point'],
    donts: ['Put forms or multi-step flows in the palette (use Dialog)', 'Use it to pick a form value from fixed options (use Combobox)', 'Put the command logic in the component (onSelect gets the chosen item to run)'],
  },
}
