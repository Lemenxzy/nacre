import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'table',
  title: '表格 QueryTable',
  summary: '记录页底座：查询结果表格，带翻页、列设置、行操作、批量条；加载与空结果时表头不跳。',
  status: 'stable',
  components: ['QueryTable', 'Pager', 'ColumnSettingsButton', 'RowActionsCell', 'SelectionBar'],
  usage: { fn: 'TableUsage', title: '用法', description: '最小用法：列定义 + 行数据。数字列右对齐、等宽。', wide: true },
  examples: [
    { fn: 'TableRowActions', title: '行操作', description: 'rowActions 给每行的操作；inlineActions 决定前几个直接露出，其余收进行尾「更多」。', wide: true },
    { fn: 'TablePaged', title: '翻页与空结果', description: 'pager 放在底部；空结果给「清空筛选」（onClearFilters）。', wide: true },
  ],
  keyboard: [
    { keys: 'Tab / Shift+Tab', action: '向前或向后经过表头、表格正文及行内控件。Tab 进正文时第一行成为当前行（停在过的行就回到那一行）。' },
    { keys: '↑ ↓', action: '移动当前行。当前行有焦点时是淡品牌底，焦点离开后退成中性灰；不画描边或焦点框。' },
    { keys: 'Return', action: '打开当前行（onOpen）' },
    { keys: 'Space', action: '切换当前聚焦的勾选框，或激活排序、分页按钮' },
  ],
  a11y: ['表格的读屏名包含本页记录数与数据列数。', '排序按钮读出列名与排序方向，激活后保留焦点。', '分页器读出当前页，行尾菜单按钮读作「更多操作」。'],
  dos: ['数字列 numeric（右对齐、等宽）', '「操作」列常驻', '空结果给「清空筛选」'],
  donts: ['加载时整表闪白（给 loading，表头不动）', '在单元格里放大段文字（lines 最多 3 行）'],
  related: ['filter', 'list'],
  en: {
    title: 'QueryTable',
    summary: 'The foundation of records pages: a query results table with paging, column settings, row actions and a selection bar; the header stays put while loading and on empty results.',
    examples: {
      TableUsage: { title: 'Usage', description: 'Minimal usage: column definitions plus row data. Numeric columns are right-aligned and tabular.' },
      TableRowActions: { title: 'Row actions', description: 'rowActions gives each row’s actions; inlineActions decides how many show directly, and the rest go into the “More” menu at the end of the row.' },
      TablePaged: { title: 'Paging and empty results', description: 'pager sits at the bottom; empty results offer “Clear filters” (onClearFilters).' },
    },
    keyboard: ['Move forward or backward through header controls, the table body and row controls. Tabbing into the body makes the first row current (or returns to the row you left).', 'Move the current row. While the table has focus the current row has a soft brand fill, turning neutral gray once focus leaves; no outlines or focus frame.', 'Open the current row (onOpen)', 'Toggle the focused checkbox or activate a sort or paging button'],
    a11y: ['The table name includes the number of records on this page and the number of data columns.', 'Sort buttons announce their column and sort direction and retain focus after activation.', 'Pagination identifies the current page. The row menu button is named “More actions”.'],
    dos: ['Mark numeric columns numeric (right-aligned, tabular)', 'Keep the “Actions” column always visible', 'Offer “Clear filters” on empty results'],
    donts: ['Flash the whole table white while loading (show loading; keep the header still)', 'Put long text in cells (lines is at most 3)'],
  },
}
