# 查询表格 QueryTable

> 桌面记录页用 QueryTable 展示筛选结果。FilterBar 负责条件，调用方更新行、总数与页码；QueryTable 负责渲染结果、行操作与分页。客户资料卡内的表格可按内容定高。

状态：stable · 组件：QueryTable、Pager、ColumnSettingsButton、RowActionsCell、SelectionBar

## 引入

```tsx
import { QueryTable, Pager, ColumnSettingsButton, RowActionsCell, SelectionBar } from 'nacre'
```

## 用法

最小用法：列定义 + 行数据。数字列右对齐、等宽。

```tsx
import { View, token } from 'nsh'
import { QueryTable } from 'nacre'
import type { QueryColumn } from 'nacre'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `$客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
]

export function TableUsage() {
  return (
    <View class="rounded-xl border border-border overflow-hidden" style={{ height: 6 * Number(token('control-h-lg')) + 6 }}>
      <QueryTable columns={columns()} rows={rows().slice(0, 5)} testID="doc-table-usage" />
    </View>
  )
}
```

## 示例

### 行操作与批量操作

rowActions 定义逐行操作，inlineActions 决定直接显示几个，其余收进「更多」。selection 给可勾选的行添加勾选框，选中后批量栏的操作只收到已勾选的记录。

```tsx
import { Text, View, signal, token } from 'nsh'
import { QueryTable, TEXT_SIZE } from 'nacre'
import type { QueryColumn } from 'nacre'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `$客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
]

export function TableRowActions() {
  const last = signal('')
  const data = rows().slice(0, 5)
  const assign = '分配'
  return (
    <View class="gap-2">
      <View class="rounded-xl border border-border overflow-hidden" style={{ height: 6 * Number(token('control-h-lg')) + 6 }}>
        <QueryTable
          columns={columns()}
          rows={data}
          rowActions={(row) => [
            { key: 'detail', label: '详情', run: () => last.set(`$详情 ${row.id}`) },
            { key: 'assign', label: assign, run: () => last.set(`${assign} ${row.id}`) },
          ]}
          inlineActions={1}
          selection={{ actions: (selected) => [{ key: 'assign', label: assign, run: () => last.set(`${assign} ${selected.map((row) => row.id).join(', ')}`) }] }}
          testID="doc-table-actions"
        />
      </View>
      <If when={last()}>{(result) => <Text accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-muted-foreground`}>{result()}</Text>}</If>
    </View>
  )
}
```

### 筛选、翻页与空结果

先翻到第 2 页，再从「筛选」选状态。选「已完结」回到第 1 页，选「已撤回」会得到零条结果。只有清空条件能恢复数据时才传 onClearFilters；点「清空筛选」回到全部 23 条。

```tsx
import { View, computed, signal } from 'nsh'
import { FilterBar, QueryTable } from 'nacre'
import type { FilterField, FilterValues, QueryColumn } from 'nacre'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `$客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
]

export function TablePaged() {
  const page = signal(1)
  const pageSize = 10
  const data = rows()
  const fields: FilterField[] = [{
    key: 'status', type: 'select', label: '状态',
    options: [
      { value: 'open', label: '处理中' },
      { value: 'closed', label: '已完结' },
      { value: 'withdrawn', label: '已撤回' },
    ],
  }]
  const values = signal<FilterValues>({})
  const filtered = computed(() => data.filter((row) => !values().status || row.statusKey === values().status))
  const setFilters = (next: FilterValues) => {
    values.set(next)
    page.set(1)
  }
  return (
    <View class="h-105 rounded-xl border border-border overflow-hidden">
      <FilterBar mode="collapsed" inset fields={fields} values={values()} onChange={setFilters} />
      <QueryTable
        columns={columns()}
        rows={filtered().slice((page() - 1) * pageSize, page() * pageSize)}
        pager={{ page: page(), pageSize, total: filtered().length, onPage: (next) => page.set(next) }}
        onClearFilters={values().status ? () => setFilters({}) : undefined}
        testID="doc-table-paged"
      />
    </View>
  )
}
```

### 列设置与卡片内的表格

在列设置中切换列和行高，编号列始终保留。卡片内使用 sizing="content" 让外层统一滚动，keyboard={false} 把页面方向键留给外层。列设置和行高由调用方保存。

```tsx
import { View, signal } from 'nsh'
import { ColumnSettingsButton, QueryTable } from 'nacre'
import type { ColumnSettings, QueryColumn, TableDensity } from 'nacre'

type Ticket = { id: string; customer: string; status: string; statusKey: string; minutes: number }

const rows = (): Ticket[] =>
  Array.from({ length: 23 }, (_, i) => ({
    id: `T${String(i + 1).padStart(3, '0')}`,
    customer: `$客户 ${i + 1}`,
    statusKey: i % 3 === 0 ? 'closed' : 'open',
    status: i % 3 === 0 ? '已完结' : '处理中',
    minutes: (i * 7) % 60,
  }))

const columns = (): QueryColumn<Ticket>[] => [
  { key: 'id', title: '工单号', width: 96 },
  { key: 'customer', title: '客户', width: 140 },
  { key: 'status', title: '状态', width: 96 },
  { key: 'minutes', title: '时长（分）', width: 96, numeric: true },
]

export function TableColumnSettings() {
  const all = columns()
  const settings = signal<ColumnSettings>({})
  const density = signal<TableDensity>('dense')
  return (
    <View class="gap-2">
      <View class="flex-row justify-end">
        <ColumnSettingsButton columns={all} locked={['id']} value={settings()} onChange={settings.set}
          onReset={() => settings.set({})} density={density} onDensity={density.set} />
      </View>
      <View class="rounded-xl border border-border overflow-hidden">
        <QueryTable testID="doc-table-card" sizing="content" borderTop={false} keyboard={false}
          density={density()} columns={all.filter((column) => !settings()[column.key]?.hide)} rows={rows().slice(0, 3)} />
      </View>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab / Shift+Tab | 向前或向后经过表头、表格正文及行内控件。Tab 进正文时第一行成为当前行（停在过的行就回到那一行）。 |
| ↑ ↓ | 移动当前行。当前行有焦点时是淡品牌底，焦点离开后退成中性灰；不画描边或焦点框。 |
| Return | 打开当前行（onOpen） |
| Space | 切换当前聚焦的勾选框，或激活排序、分页按钮 |

## 无障碍

- 表格的读屏名包含本页记录数与数据列数。
- 排序按钮读出列名与排序方向，激活后保留焦点。
- 分页器读出当前页，行尾菜单按钮读作「更多操作」。

## 该用 / 不该用

**该用**

- 数字列 numeric（右对齐、等宽）
- 「操作」列常驻
- 空结果给「清空筛选」

**不该用**

- 加载时整表闪白（给 loading，表头不动）
- 在单元格里放大段文字（lines 最多 3 行）

## API

### QueryTable

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `columns` * | `QueryColumn<Row>[]` | — |  |
| `rows` * | `Row[]` | — |  |
| `state` | `QueryTableState` | — |  |
| `loading` | `boolean` | — |  |
| `density` | `'default' \| 'dense'` | — | default 表头 40 / 行 36；dense 32 / 32 |
| `arrowKeys` | `'focus' \| 'page'` | — | ↑↓ 选行、⏎ 打开什么时候生效：`focus`（默认）只在焦点在表格里时，不抢页面上别的控件的方向键； `page` 整页都归表格（记录页：表格是页面的主体，进页就能 ↑↓）。整页键盘模型第二期接上区域后，`page` 改为「表格所在区域有焦点」 |
| `verticalScrollbar` | `boolean` | — | 竖向滚动条，默认显示；所在分栏做宽度动画时关掉，免得它跟着表格右缘横扫过去 |
| `sort` | `QuerySort \| null` | — |  |
| `onSortChange` | `(sort: QuerySort \| null) => void` | — |  |
| `onColumnMove` | `(order: string[]) => void` | — |  |
| `onColumnResize` | `(key: string, width: number) => void` | — | 给了就能拖列右缘调宽（拖动中每步回调）；列宽由调用方存、再经 columns[].width 传回（受控） |
| `onOpen` | `(row: Row, index: number) => void` | — | 双击或回车打开一行（单击只选中） |
| `opened` | `number \| null` | — | 打开详情的那一行：整行 selection 底常亮（同 macOS 邮件里打开着的那封，与键盘当前行、勾选区分）；非空时 ↑↓ 换行也换详情 |
| `rowActions` | `(row: Row, index: number) => RowAction[]` | — | 「操作」列，固定在最右 |
| `inlineActions` | `number` | — |  |
| `selection` | `{ actions: (rows: Row[]) => RowAction[]; canSelect?: (row: Row) => boolean }` | — | 给了就有勾选列与底部批量条 |
| `onRowContextMenu` | `(row: Row, index: number, at: MenuPoint) => void` | — |  |
| `onHeaderContextMenu` | `(key: string, at: MenuPoint) => void` | — |  |
| `pager` | `PagerProps` | — |  |
| `empty` | `JSX.Element` | — | 整个换掉空态；一般不用，给 emptyTitle / emptyDescription 就够 |
| `emptyTitle` | `string` | — | 本来没有数据时的空态标题（「没有委托订单」），默认「暂无数据」 |
| `emptyDescription` | `string` | — | 本来没有数据时标题下的一句说明 |
| `onClearFilters` | `() => void` | — | 有筛选条件时给：空结果换成「当前筛选无结果」+ 说明 +「清空筛选」按钮，和本来没有数据分开 |
| `sizing` | `'fill' \| 'content'` | — | fill（默认）：撑满父级，行多了表内竖向滚动（查询页）。 content：高度跟内容走（表头 + 各行，空表是紧凑的空态，加分页条），嵌在卡片、抽屉里由外层滚动；横向溢出时底部再让出滚动条的高度， 覆盖式滚动条不压最后一行 |
| `borderTop` | `boolean` | — | 顶部 1pt 分隔线，默认有（接在筛选栏下面）；放在自带描边的卡片里时关掉 |
| `keyboard` | `boolean` | — | 收不收全局的 ↑↓⏎（默认收）：页面被保活隐藏、或表格嵌在别的面板里时关掉，免得抢走前台的按键 |
| `testID` | `string` | `'record'` | testID 前缀，默认 record |

\* 必填

### Pager

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `page` * | `number` | — |  |
| `pageSize` * | `number` | — |  |
| `pageSizes` | `readonly number[]` | — |  |
| `total` | `number` | `0` | 不知道总数时（模板 ignore_count）不给，用 hasNext 推页数 |
| `hasNext` | `boolean` | — |  |
| `onPage` * | `(page: number) => void` | — |  |
| `onPageSize` | `(size: number) => void` | — |  |
| `compact` | `boolean` | — | 只有上一页 / 下一页（右栏这类窄处） |
| `leading` | `JSX.Element` | — | 底栏左侧（勾选后的批量条）；不给时左侧显示数据更新时间 |
| `updatedAt` | `number \| null` | `0` | 上次加载成功的时间（毫秒）：「更新于 HH:mm:ss」 |
| `updating` | `boolean` | — | 正在重查：「数据更新中…」 |
| `testID` | `string` | `'record'` |  |

\* 必填

### ColumnSettingsButton

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `columns` * | `readonly ColumnInfo[]` | — |  |
| `value` * | `ColumnSettings` | — |  |
| `locked` | `readonly string[]` | — |  |
| `onChange` * | `(next: ColumnSettings) => void` | — |  |
| `onReset` * | `() => void` | — |  |
| `density` | `Signal<TableDensity>` | — | 给了就在脚部上方出「行高」切换：标准（default）/ 紧凑（dense），持久化由调用方做 |
| `onDensity` | `(next: TableDensity) => void` | — |  |

\* 必填

### RowActionsCell

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `actions` * | `RowAction[]` | — |  |
| `inline` | `number` | — |  |
| `testID` * | `string` | — |  |

\* 必填

### SelectionBar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `actions` * | `RowAction[]` | — |  |
| `count` * | `number` | — |  |
| `onClear` * | `() => void` | — |  |
| `testID` | `string` | `'record-batch'` |  |

\* 必填

## 相关

- 筛选栏与条件 FilterBar / FilterChip（filter）
- 列表 List（list）
- 空态 EmptyState（empty-state）
