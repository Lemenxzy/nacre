import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'combobox',
  title: '组合框 Combobox',
  summary: '可搜索的选择：选项多于 10 个出搜索行，可分组、可禁用单项。表单里的单选用 SelectMenu（nsh/base 的 Select，只按标题搜索；要按别名搜用 ComboboxPopover）；Combobox 的 multiple 多选（点「应用」才交出）由筛选芯片的多选编辑器使用，见筛选栏页。',
  status: 'experimental',
  components: ['Combobox', 'SelectMenu', 'ComboboxPopover', 'TouchComboboxSheet', 'TouchValueRow'],
  usage: { fn: 'ComboboxUsage', title: '用法' },
  examples: [
    { fn: 'ComboboxTouchLabels', device: 'touch', title: '手机分组多选', description: '值行放在分组里，面板带搜索，行首色点交代标签色调；只读行置灰不可点。勾选后点「确认选择」回写，关闭面板丢弃未确认的改动。', wide: true },
    { fn: 'ComboboxTouchForm', device: 'touch', title: '手机表单多选', description: '点值行打开面板。确认后回写选择，直接关闭保留原值。', wide: true },
    { fn: 'ComboboxTouchTrigger', title: '跨端选择入口', description: '同一入口在桌面打开锚定浮层，在手机打开底部面板。选中后回写值与可读名称。', wide: true },
    { fn: 'ComboboxKeywords', title: '按别名搜索', description: 'keywords 给选项补可搜的文本（英文名、拼音、旧称），搜索时和 label 一起匹配。' },
    { fn: 'ComboboxNoSearch', title: '不出搜索行', description: '页大小、小时这类纯数字列表即使多于 10 项也传 searchable={false}，打开后直接用方向键。', touch: '页大小、小时这类纯数字列表即使多于 10 项也传 searchable={false}，面板里直接点选。' },
    { fn: 'ComboboxDisabled', title: '禁用', description: 'SelectMenu 传 disabled 不再弹出，触发器自己也传 disabled 画禁用样式。' },
    {
      fn: 'ComboboxAsync',
      title: '服务端搜索',
      description:
        'onSearch 让组合框不在本地过滤：每次输入回调，调用方防抖后请求，把结果换进 options；loading 时搜索行尾转圈。status 是列表顶上的一行提示（正在搜索、没有找到），带 action 的提示行可选，⏎ 执行（重试）、浮层不关。renderOption 画自定义行（命中词用 Highlight），当前行淡底与行尾勾仍由组合框给。没输入时列「最近」分组。试试输入「陈」或「500」。',
    },
  ],
  keyboard: [
    { keys: '输入', action: '过滤选项，第一项自动高亮' },
    { keys: '↑ ↓', action: '在选项间移动（跳过禁用项）' },
    { keys: 'Return', action: '选中高亮项；单选随即收起' },
    { keys: 'Return（提示行）', action: '异步模式下落在带 action 的提示行上：执行（重试），浮层不关' },
    { keys: 'Esc', action: '有搜索词时先清空，再按收起' },
    { keys: 'Tab / ⇧Tab', action: '单选时收起并移走焦点' },
  ],
  a11y: [
    '列表的读屏名是 accessibilityLabel（字段名）；ComboboxPopover 的触发器读屏名是「字段名：当前值」。',
    '选中项在行尾打勾，不只靠底色；长选项截断时悬停看全文。',
    '异步模式搜索中读屏报忙；提示行是列表里的一项，读屏念出「正在搜索」「没有找到」。',
  ],
  dos: ['超过 10 项出搜索行', '长选项截断并悬停看全文', '相邻同组选项用 group 归到小标题下', '服务端搜索用 onSearch + status，失败给可重试的提示行'],
  donts: ['选项少时也出搜索行', '用它触发动作（用 DropdownMenu）', '异步模式里保留上一轮结果让回车选中（搜索中清掉或禁用旧行）'],
  related: ['select', 'cascader', 'filter'],
  en: {
    title: 'Combobox',
    summary: 'Searchable selection: a search field appears with more than 10 options, options can be grouped, and individual ones disabled. Single selection in forms uses SelectMenu (nsh/base Select, which searches titles only; use ComboboxPopover to search by alias); Combobox’s multiple selection (handed over only when you click “Apply”) is used by the filter chip’s multi-select editor; see the FilterBar page.',
    examples: {
      ComboboxTouchLabels: { title: 'Grouped multiple selection on a phone', description: 'The value row sits in a group; the sheet has search and a leading dot for each label’s tone, and a read-only row is dimmed and not tappable. Tap “Apply” to commit; dismissing the sheet discards unconfirmed changes.' },
      ComboboxTouchForm: { title: 'Multiple selection on a phone', description: 'Tap the value row to open the sheet. Apply commits the selection. Dismissing preserves the previous value.' },
      ComboboxTouchTrigger: { title: 'Responsive selection trigger', description: 'Use one trigger for a desktop popover and a bottom sheet on a phone. The selected value is reflected in the trigger and its accessible name.' },
      ComboboxUsage: { title: 'Usage' },
      ComboboxKeywords: { title: 'Search by alias', description: 'keywords adds searchable text to an option (English name, pinyin, former name), matched together with label.' },
      ComboboxNoSearch: { title: 'No search field', description: 'Purely numeric lists such as page size or hour pass searchable={false} even with more than 10 items; once open, use the arrow keys directly.', touch: 'Purely numeric lists such as page size or hour pass searchable={false} even with more than 10 items; pick directly in the sheet.' },
      ComboboxDisabled: { title: 'Disabled', description: 'SelectMenu with disabled no longer opens; the trigger also takes disabled to draw the disabled style.' },
      ComboboxAsync: {
        title: 'Server search',
        description:
          'onSearch turns off local filtering: every keystroke calls back, the caller debounces, requests and swaps the results into options; loading shows a spinner at the end of the search row. status is a hint row at the top of the list (searching, nothing found); a hint with an action is selectable and ⏎ runs it (retry) without closing. renderOption draws a custom row (highlight matches with Highlight) while the combobox still gives the current-row fill and the trailing check. With no query it lists a “Recent” group. Try typing “Chen” or “500”.',
      },
    },
    keyboard: [
      'Filter the options and highlight the first one',
      'Move between options (skipping disabled ones)',
      'Select the highlighted option; single selection then closes',
      'In async mode, on a hint row with an action: run it (retry) and stay open',
      'Clear the query first if there is one, then close',
      'In single selection, close and move focus away',
    ],
    a11y: [
      'The list’s screen reader name is accessibilityLabel (the field name); a ComboboxPopover trigger’s is “field name: current value”.',
      'The selected option gets a checkmark at the end of the row, not just a fill; truncated long options show the full text on hover.',
      'In async mode the list is announced busy while searching; the hint row is an item in the list, so “Searching” and “Nothing found” are read out.',
    ],
    dos: ['Show a search field above 10 options', 'Truncate long options and show the full text on hover', 'Group adjacent options of the same kind under a subheading with group', 'For server search use onSearch + status, and give a retryable hint row on failure'],
    donts: ['Show a search field for only a few options', 'Use it to trigger actions (use DropdownMenu)', 'Keep the previous round’s results selectable by Return while searching (clear or disable stale rows)'],
  },
}
