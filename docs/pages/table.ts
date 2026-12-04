import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'table',
  title: '查询表格 QueryTable',
  summary: '桌面记录页用 QueryTable 展示筛选结果。FilterBar 负责条件，调用方更新行、总数与页码；QueryTable 负责渲染结果、行操作与分页。客户资料卡内的表格可按内容定高。',
  status: 'stable',
  components: ['QueryTable', 'Pager', 'ColumnSettingsButton', 'RowActionsCell', 'SelectionBar'],
  usage: { fn: 'TableUsage', title: '用法', description: '最小用法：列定义 + 行数据。数字列右对齐、等宽。', wide: true },
  examples: [
    { fn: 'TableRowActions', title: '行操作与批量操作', description: 'rowActions 定义逐行操作，inlineActions 决定直接显示几个，其余收进「更多」。selection 给可勾选的行添加勾选框，选中后批量栏的操作只收到已勾选的记录。', wide: true },
    { fn: 'TablePaged', title: '筛选、翻页与空结果', description: '先翻到第 2 页，再从「筛选」选状态。选「已完结」回到第 1 页，选「已撤回」会得到零条结果。只有清空条件能恢复数据时才传 onClearFilters；点「清空筛选」回到全部 23 条。', wide: true },
    { fn: 'TableColumnSettings', title: '列设置与卡片内的表格', description: '在列设置中切换列和行高，编号列始终保留。卡片内使用 sizing="content" 让外层统一滚动，keyboard={false} 把页面方向键留给外层。列设置和行高由调用方保存。', wide: true },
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
  related: ['filter', 'list', 'empty-state'],
  en: {
    title: 'QueryTable',
    summary: 'QueryTable displays results on desktop records pages. FilterBar edits the conditions, the caller updates the rows, total and page, and QueryTable renders the results, row actions and pager. Tables in customer profile cards can size to content.',
    examples: {
      TableUsage: { title: 'Usage', description: 'Minimal usage: column definitions plus row data. Numeric columns are right-aligned and tabular.' },
      TableRowActions: { title: 'Row and batch actions', description: 'Set rowActions for per-row commands. inlineActions controls how many are visible, with the rest in More. Pass selection to enable checkboxes. Batch actions receive only the checked records.' },
      TablePaged: { title: 'Filtering, paging and empty results', description: 'Go to page 2, open Filter and pick Status. Closed resets the page to 1. Withdrawn returns no rows. Supply onClearFilters when clearing a condition can restore results. Clear filters brings back all 23 tickets.' },
      TableColumnSettings: { title: 'Column settings and tables in cards', description: 'Toggle columns and row density in settings. The ID column stays visible. Use sizing="content" for a card that scrolls with its container and keyboard={false} to leave page-level arrow keys to the surrounding view. The caller owns column settings and density.' },
    },
    keyboard: ['Move forward or backward through header controls, the table body and row controls. Tabbing into the body makes the first row current (or returns to the row you left).', 'Move the current row. While the table has focus the current row has a soft brand fill, turning neutral gray once focus leaves; no outlines or focus frame.', 'Open the current row (onOpen)', 'Toggle the focused checkbox or activate a sort or paging button'],
    a11y: ['The table name includes the number of records on this page and the number of data columns.', 'Sort buttons announce their column and sort direction and retain focus after activation.', 'Pagination identifies the current page. The row menu button is named “More actions”.'],
    dos: ['Mark numeric columns numeric (right-aligned, tabular)', 'Keep the “Actions” column always visible', 'Offer “Clear filters” on empty results'],
    donts: ['Flash the whole table white while loading (show loading; keep the header still)', 'Put long text in cells (lines is at most 3)'],
  },
}
