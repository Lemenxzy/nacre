import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'description-list',
  title: '描述列表 DescriptionList',
  summary: '只读的 label / value 行：右栏客户资料、工单详情、通话信息、合并预览。标签列定宽灰字，值 12pt 可折行，可带复制钮；空值显示占位。不是表单字段，可编辑的用 Field。',
  status: 'experimental',
  components: ['DescriptionList', 'DescriptionItem', 'CopyButton', 'RevealableValue', 'CopyText'],
  usage: {
    fn: 'DescriptionListUsage',
    title: '用法',
    description: '纯文字的值给 value（空串显示 emptyText，默认 `EMPTY_VALUE`，即淡色的「--」）；给 copyValue 后点整段值就复制：悬停淡底并露出复制图标，复制后换成对勾 1.5 秒。标签宽与行距在 DescriptionList 上定一次。',
  },
  examples: [
    { fn: 'RevealableContact', title: '查看、收起与复制脱敏字段', description: '传入当前可显示的 value 和 masked。请求中 loading 禁用查看按钮，收起时复制入口随明文撤下。行菜单负责切换时，用 indicator 显示状态。权限、请求与客户切换由应用管理。' },
    {
      fn: 'DescriptionListRich',
      title: '自定义值、长文与脱敏',
      description: '标签、链接这类值放 children，横排可折行；长文直接折行，标签停在首行。masked 的值不出复制钮（复制脱敏值没意义），读屏名补「已脱敏」；查看明文、拨号这类动作由应用放在 children 里。',
    },
    {
      fn: 'DescriptionListDensity',
      title: '紧凑与单行截断',
      description: 'density="compact" 行高 18、行间 2（默认 default 行高 20、行间 6，文字行与带标签的行一样高），放进预览块、卡片里的几行纯文字；有 Tag 的行用默认；英文长标签要么放宽 labelWidth，要么 truncateLabel（单行截断、悬停看全文）。编号、号码这类不该折行的值用 truncate。',
    },
    {
      fn: 'DescriptionListTiles',
      title: '关键事实小块 layout="tiles"',
      description: '右栏头部这类「几个要扫一眼的事实」：两列浅灰小块，标签在上（11 淡灰）、值在下（13 中等字重），同一行的块等高；长值用 span={2} 占满一行。值单行截断、悬停看全文，复制与 children 同普通行。项多于六个、或要逐行对照时仍用默认的行。',
    },
    {
      fn: 'DescriptionListSpread',
      title: '属性行 layout="spread"',
      description: '分区里的元信息（会话来源、时间、终端）：图标 + 淡灰标签靠左，值（12 中等字重）靠右端，值长时在右侧折行；标签不用定宽。icon 只在这个布局里画，每行一个，帮着扫读。',
    },
    {
      fn: 'CopyTextUsage',
      title: '点文字复制 CopyText',
      description: '编号、ID、单元格里的值：整段是按钮，点文字或复制图标都能复制。悬停淡底、按下深一档，复制后图标换成对勾 1.5 秒。内容里还有别的按钮（显示明文的眼睛）时放在 CopyText 外面。',
    },
    { fn: 'CopyButtonUsage', title: '单独的复制钮 CopyButton', description: '编号、表格单元格旁的复制：默认常显；reveal 在桌面悬停或聚焦时显示，手机保持可见。需要记录失败原因时传 onError。', touch: '编号、单元格旁的复制钮在手机上常显，点按复制并提示。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦到复制钮（reveal 的钮聚焦时显示）' },
    { keys: 'Space / Return', action: '复制，读屏名换成「已复制」' },
  ],
  a11y: [
    '标签与值都是文字，读屏按顺序读；值为空时读 emptyText，没给就读「暂无数据」，不读横线。',
    '复制钮的读屏名默认「复制」，同一屏有多个时传 copyLabel 写清复制什么（「复制会话编号」）。',
    'masked 的值读屏名后补「已脱敏」，不靠星号让人猜。',
  ],
  dos: ['右栏、详情、预览里的只读字段用它排', '同一组行用一个 DescriptionList 定标签宽', '英文长标签放宽 labelWidth 或 truncateLabel，并在英文 / 日文下看一眼'],
  donts: ['当表单用（可编辑的用 Field）', '自己写剪贴板与对勾（用 copyValue 或 CopyButton）', '给脱敏值放复制钮'],
  related: ['field', 'timeline', 'tag', 'icon-button'],
  en: {
    title: 'DescriptionList',
    summary: 'Read-only label / value rows: customer profile in the right panel, ticket details, call info, merge previews. Labels sit in a fixed-width gray column, values are 12pt and wrap, and can carry a copy button; empty values show a placeholder. Not a form field: use Field for editable values.',
    examples: {
      RevealableContact: { title: 'Reveal, hide and copy a masked field', description: 'Pass the permitted display value and masked state. Loading disables the toggle, and masking removes the copy action. Use indicator for a row controlled from its menu. The application owns permissions, requests and customer changes.' },
      DescriptionListUsage: {
        title: 'Usage',
        description: 'Give plain-text values as value (an empty string shows emptyText, `EMPTY_VALUE` (a faint “--”) by default); copyValue adds a button that appears on row hover or Tab focus on desktop, stays visible on phones, and shows a check for 1.5 seconds after copying. Set the label width and spacing once on DescriptionList.',
      },
      DescriptionListRich: {
        title: 'Custom values, long text and masking',
        description: 'Put tags, links and the like in children, laid out in a wrapping row; long text wraps and the label stays on the first line. A masked value gets no copy button (copying a masked value is pointless), and its accessible name adds “masked”; actions such as reveal or dial go in children.',
      },
      DescriptionListDensity: {
        title: 'Compact and single-line',
        description: 'density="compact" uses 18pt rows 2pt apart (the default uses 20pt rows 6pt apart, so text rows match rows with tags), for a few plain-text rows in a preview box or card; keep the default for rows with Tags; for long English labels widen labelWidth or use truncateLabel (single line, full text on hover). Use truncate for IDs and numbers that shouldn’t wrap.',
      },
      DescriptionListTiles: {
        title: 'Key facts as tiles: layout="tiles"',
        description: 'For a few facts people scan, such as the top of a side panel: two columns of light gray tiles, the label (12pt, muted) above the value (13pt, medium), tiles in a row matching heights; span={2} gives a long value the full row. Values stay on one line with the full text on hover; copying and children work as in rows. With more than six items, or when values are compared row by row, keep the default rows.',
      },
      DescriptionListSpread: {
        title: 'Property rows: layout="spread"',
        description: 'Metadata inside a section (source, times, device): an icon and a muted label on the left, the value (12pt, medium) at the right edge, wrapping on the right when long; labels need no fixed width. icon is drawn only in this layout, one per row, to help scanning.',
      },
      CopyTextUsage: {
        title: 'Click-to-copy text: CopyText',
        description: 'IDs and values in fields or cells: the whole text is a button, so clicking the text or the icon copies. Hover tints it, pressing tints it deeper, and the icon turns into a check for 1.5 seconds after copying. Keep other buttons (a reveal eye) outside CopyText.',
      },
      CopyButtonUsage: {
        title: 'Standalone CopyButton',
        description: 'Copy next to an ID or in a table cell. Always visible by default; reveal shows it on hover or focus on desktop and keeps it visible on phones. Pass onError to log clipboard failures.',
        touch: 'On phones the copy button beside IDs and cells is always visible; tap to copy with a confirmation.'
      },
    },
    keyboard: ['Focus the copy button (a reveal button shows while focused)', 'Copy; the accessible name changes to “Copied”'],
    a11y: [
      'Labels and values are text and are read in order; an empty value reads emptyText, or “No data” when none is given, never the dash.',
      'The copy button’s accessible name is “Copy” by default; with several on one screen, pass copyLabel to say what it copies (“Copy chat ID”).',
      'A masked value adds “masked” to its accessible name instead of leaving people to guess from asterisks.',
    ],
    dos: ['Lay out read-only fields in the right panel, details and previews with it', 'Use one DescriptionList per group of rows to fix the label width', 'Widen labelWidth or use truncateLabel for long English labels, and check English and Japanese'],
    donts: ['Use it as a form (use Field for editable values)', 'Write your own clipboard call and check (use copyValue or CopyButton)', 'Put a copy button on a masked value'],
  },
}
