import { Text, View, computed, effect, keymap, signal, token, untracked } from 'nsh'
import { Button } from '../Button'
import { FOCUS_RING, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import type { JSX, ViewRef } from 'nsh'
import { DataTable } from 'nsh/base'
import type { DataTableColumn, DataTableContextMenu, DataTablePress, DataTableRef } from 'nsh/base'
import { EmptyState } from '../EmptyState'
import { HelpTip } from '../HelpTip'
import { CheckBox } from '../Checkbox'
import { popupOpen } from '../menu'
import type { MenuPoint } from '../menu'
import { Skeleton, delayed } from '../Skeleton'
import { useActive } from '../Activity'
import { uiText } from '../../text'
import { Pager } from './Pager'
import type { PagerProps } from './Pager'
import { RowActionsCell, SelectionBar, actionsWidth } from './RowActions'
import { createTableState } from './state'
import type { QueryTableState } from './state'
import type { RowAction } from './RowActions'
import { estimateTextWidth, textTooltip } from '../HelpTip'
import { TEXT_SIZE } from '../textSize'

export type QueryColumn<Row> = {
  key: string
  title: string
  width?: number
  minWidth?: number
  /** 列最宽多少，内容再长就截断 */
  maxWidth?: number
  /** 超出列宽时最多几行再省略（默认 1）；表格只有一种行高，按最多行的列放到 48（两行）/ 64（三行） */
  lines?: 1 | 2 | 3
  /** 表头标题后的 ⓘ 说明（口径、统计区间） */
  help?: string
  /** 右对齐 + tabular */
  numeric?: boolean
  /** 默认文字的轻重：不给时首个数据列是 500 字重的前景色（这一行的名字），其余列退一档 text-secondary；`muted` 再退一档（时间、编号这类次要列）。自带 render 的列不受影响 */
  tone?: 'primary' | 'secondary' | 'muted'
  sortable?: boolean
  fixed?: boolean | 'left' | 'right'
  /** 不可拖动（列设置里也不可隐藏，由调用方处理） */
  locked?: boolean
  render?: (row: Row, index: number) => JSX.Element
}

export type QuerySort = { key: string; direction: 'ascending' | 'descending' }

export type QueryTableProps<Row> = {
  columns: QueryColumn<Row>[]
  rows: Row[]
  state?: QueryTableState
  loading?: boolean
  /** default 表头 40 / 行 36；dense 32 / 32 */
  density?: 'default' | 'dense'
  /**
   * ↑↓ 选行、⏎ 打开什么时候生效：`focus`（默认）只在焦点在表格里时，不抢页面上别的控件的方向键；
   * `page` 整页都归表格（记录页：表格是页面的主体，进页就能 ↑↓）。整页键盘模型第二期接上区域后，`page` 改为「表格所在区域有焦点」
   */
  arrowKeys?: 'focus' | 'page'
  /** 竖向滚动条，默认显示；所在分栏做宽度动画时关掉，免得它跟着表格右缘横扫过去 */
  verticalScrollbar?: boolean
  sort?: QuerySort | null
  onSortChange?: (sort: QuerySort | null) => void
  onColumnMove?: (order: string[]) => void
  /** 给了就能拖列右缘调宽（拖动中每步回调）；列宽由调用方存、再经 columns[].width 传回（受控） */
  onColumnResize?: (key: string, width: number) => void
  /** 双击或回车打开一行（单击只选中） */
  onOpen?: (row: Row, index: number) => void
  /** 打开详情的那一行：整行 selection 底常亮（同 macOS 邮件里打开着的那封，与键盘当前行、勾选区分）；非空时 ↑↓ 换行也换详情 */
  opened?: number | null
  /** 「操作」列，固定在最右 */
  rowActions?: (row: Row, index: number) => RowAction[]
  inlineActions?: number
  /** 给了就有勾选列与底部批量条 */
  selection?: { actions: (rows: Row[]) => RowAction[]; canSelect?: (row: Row) => boolean }
  onRowContextMenu?: (row: Row, index: number, at: MenuPoint) => void
  onHeaderContextMenu?: (key: string, at: MenuPoint) => void
  pager?: PagerProps
  /** 整个换掉空态；一般不用，给 emptyTitle / emptyDescription 就够 */
  empty?: JSX.Element
  /** 本来没有数据时的空态标题（「没有委托订单」），默认「暂无数据」 */
  emptyTitle?: string
  /** 本来没有数据时标题下的一句说明 */
  emptyDescription?: string
  /** 有筛选条件时给：空结果换成「当前筛选无结果」+ 说明 +「清空筛选」按钮，和本来没有数据分开 */
  onClearFilters?: () => void
  /**
   * fill（默认）：撑满父级，行多了表内竖向滚动（查询页）。
   * content：高度跟内容走（表头 + 各行，空表是紧凑的空态，加分页条），嵌在卡片、抽屉里由外层滚动；横向溢出时底部再让出滚动条的高度，
   * 覆盖式滚动条不压最后一行
   */
  sizing?: 'fill' | 'content'
  /** 顶部 1pt 分隔线，默认有（接在筛选栏下面）；放在自带描边的卡片里时关掉 */
  borderTop?: boolean
  /** 收不收全局的 ↑↓⏎（默认收）：页面被保活隐藏、或表格嵌在别的面板里时关掉，免得抢走前台的按键 */
  keyboard?: boolean
  /** testID 前缀，默认 record */
  testID?: string
}

const SELECT_KEY = '__select'
/** content 档空表的表体高：sm 空态的上下边距 + 图标 + 标题；有说明、有「清空筛选」时各加一行 */
const EMPTY_BODY = 116
const EMPTY_DESCRIPTION = 18
const EMPTY_ACTION = 36
/** 覆盖式横向滚动条的高（scrollbar.ts h-[11px]）加 1 */
const SCROLLBAR_GUTTER = 12
const PAGER_HEIGHT = 48
const UPDATING_HEIGHT = 26
const ACTIONS_KEY = '__actions'

/** 首个数据列（第一个左固定的数据列，没有就第一个数据列；勾选列不算）：内边距由 leadCell 给 */
const leadIndexOf = (list: readonly DataTableColumn[]): number => {
  const fixed = list.findIndex((c) => c.key !== SELECT_KEY && (c.fixed === true || c.fixed === 'left'))
  return fixed >= 0 ? fixed : list.findIndex((c) => c.key !== SELECT_KEY && c.key !== ACTIONS_KEY)
}

/**
 * 固定列的边：1pt 分隔线常驻（左侧画在 fixedEdge，右侧是「操作」列的左描边）。内容压在固定列下面时，
 * 在表格上叠一条贯穿表头与表体的 10pt 淡阴影（约 6%），显隐 200ms 淡入淡出、滚到头收起。
 * 叠在表格上而不是画进单元格：单元格各画一段会被表头裁掉，滚动时也逐行重绘、显隐不同步
 */
function EdgeShadow(props: { side: 'start' | 'end'; offset: number; shown: boolean }) {
  return (
    <View
      class="absolute top-0 bottom-0 w-2.5 to-transparent transition-opacity duration-200 ease-ui"
      classList={{
        'bg-linear-to-r from-foreground/6': props.side === 'start',
        'bg-linear-to-l from-foreground/6': props.side === 'end',
        'opacity-100': props.shown,
        'opacity-0': !props.shown,
      }}
      style={{ pointerEvents: 'none', ...(props.side === 'start' ? { left: props.offset } : { right: props.offset }) }}
    />
  )
}

/**
 * 左固定区右缘在表头里的那 1pt：表体的线由 DataTable 的 fixedEdge 画在固定列宽的最后 1pt，但它从表头下沿开始，表头缺一段。
 * 同样叠在表格上补齐（与表体同 x），不写进列的 headerClass：给勾选列表头加 border-r 后，留言记录的勾选用例在无头里约 2/3 次按不中 record-select-1（原因未查明）
 */
function HeaderEdge(props: { left: number; height: number }) {
  return <View class="absolute top-0 w-px bg-border" style={{ pointerEvents: 'none', left: props.left, height: props.height }} />
}

/** 骨架最多画几行：再多已出可视区，多画只是多挂节点 */
const SKELETON_ROWS = 12
/** 骨架灰条高（h-3） */
const BAR_HEIGHT = 12
/** 还没有列时的示意灰条：宽度依次 56 / 80 / 128 / 64 / 96，间距 32，从 12 起 */
const PLACEHOLDER_BARS = [56, 80, 128, 64, 96].map((width, i, list) => ({ width, left: 12 + list.slice(0, i).reduce((sum, w) => sum + w + 32, 0) }))

type SkeletonBar = { key: string; left: number; top: number; width: number; height: number }

/**
 * 首屏骨架：和真表同几何（行同高、行线、列同宽同内边距），数据到了只换内容不跳。
 * 列已知时真表头已经在上面，每列在自己的格子里出一条灰条，左缘与表头文字对齐；还没有列时自己画一条表头带和几条示意。
 * 灰条长度照真实内容：数字列短（列宽约 1/3）、靠右；文本列约占内容区 60%。
 * 挂载要轻：行数只取可视区放得下的（最多 12 行），只画可视宽度以内的列；行线一层、灰条一层，灰条每条一个节点、绝对定位，
 * 整层一个脉动动画（减少动效时不动）
 */
function TableSkeleton(props: { testID: string; header: number | null; row: number; count: number; height: number; width: number; columns: readonly DataTableColumn[] }) {
  const barWidth = (column: DataTableColumn) => {
    if (column.key === SELECT_KEY) return 14
    const width = column.width ?? 120
    // 数字列：列宽 1/3、最长 48（吃满剩余宽度的数字列不该画出一条长条，真实值多是「7m」「1,284」）
    if (column.align === 'end') return Math.max(16, Math.min(48, Math.round(width / 3)))
    return Math.max(16, Math.min(160, Math.round((width - 24) * 0.6)))
  }
  const headerHeight = () => props.header ?? 0
  const rowCount = () => {
    const room = props.height - headerHeight()
    const fits = room > 0 ? Math.ceil(room / props.row) : SKELETON_ROWS
    return Math.max(1, Math.min(SKELETON_ROWS, props.count, fits))
  }
  // 每行各列灰条的横向位置：格子左右各 12 内边距，数字列靠右，勾选列居中；起点超出可视宽度的列不画
  const lanes = computed(() => {
    if (!props.columns.length) return PLACEHOLDER_BARS
    const room = props.width > 0 ? props.width : Infinity
    const out: Array<{ left: number; width: number }> = []
    let x = 0
    for (const column of props.columns) {
      if (x >= room) break
      const cell = column.width ?? 120
      const width = barWidth(column)
      const left = column.key === SELECT_KEY ? x + (cell - width) / 2 : column.align === 'end' ? x + cell - 12 - width : x + 12
      out.push({ left, width })
      x += cell
    }
    return out
  })
  const bars = computed(() => {
    const out: SkeletonBar[] = []
    if (props.header !== null) out.push({ key: 'header', left: 12, top: (headerHeight() - 10) / 2, width: 96, height: 10 })
    const list = lanes()
    for (let row = 0; row < rowCount(); row++) {
      const top = headerHeight() + row * props.row + (props.row - BAR_HEIGHT) / 2
      list.forEach((lane, i) => out.push({ key: `${row}:${i}`, left: lane.left, top, width: lane.width, height: BAR_HEIGHT }))
    }
    return out
  })
  return (
    <View testID={props.testID} class="flex-1 bg-background overflow-hidden">
      <If when={props.header !== null}>
        <View class="bg-surface border-b border-border" style={{ height: headerHeight() }} />
      </If>
      <Each of={Array.from({ length: rowCount() }, (_, i) => i)} key="index">
        {() => <View class="border-b border-border" style={{ height: props.row }} />}
      </Each>
      <View class="absolute left-0 top-0 right-0 bottom-0 motion-safe:animate-pulse" style={{ pointerEvents: 'none' }}>
        <Each of={bars()} key={(bar) => bar.key}>
          {(bar) => <Skeleton pulse={false} class="absolute" style={{ left: bar().left, top: bar().top, width: bar().width, height: bar().height }} />}
        </Each>
      </View>
    </View>
  )
}

/** 网页版 QueryTable 的表格部分（DataTable）：分页、行操作、勾选与批量条；重查时旧结果仍可读，另有 ↑↓ 选行、⏎ 打开 */
export function QueryTable<Row>(props: QueryTableProps<Row>) {
  const state = props.state ?? createTableState()
  const id = () => props.testID ?? 'record'
  const rows = () => props.rows
  const tableName = () => {
    const count = rows().length
    const dimensions = uiText('ui.table.result_count', [count, props.columns.length])
    const current = state.active()
    return current !== null && current >= 0 && current < count
      ? `${dimensions} · ${uiText('ui.table.current_row', [current + 1, count])}`
      : dimensions
  }
  const dense = () => props.density === 'dense'
  const actionLists = computed(() => (props.rowActions ? rows().map((row, i) => props.rowActions?.(row, i) ?? []) : []))
  const columnOf = computed(() => new Map(props.columns.map((c) => [c.key, c])))
  // 读响应式的行：筛选 / 翻页换了行，勾选框的禁用态跟着重算（DataTable 按下标复用单元格）
  const selectable = (index: number) => {
    const row = rows()[index]
    return row !== undefined && (props.selection?.canSelect?.(row) ?? true)
  }
  // 操作列宽按当页各行的动作算；只增不减，翻页不抖（网页版 QueryTable 列宽只增不减）
  let widestActions = 0
  const actionsColumnWidth = () => {
    widestActions = Math.max(widestActions, actionsWidth(actionLists(), props.inlineActions))
    return widestActions
  }
  // 表格可视宽度（不含竖向滚动条之外的东西），用来把列补满；高度定骨架画几行
  const viewportWidth = signal(0)
  const viewportHeight = signal(0)
  const columns = computed(() => {
    const list: DataTableColumn[] = props.columns.map((c) => ({
      key: c.key,
      title: c.title,
      width: c.width,
      minWidth: c.minWidth ?? 60,
      maxWidth: c.maxWidth,
      // 排序按钮随表头内容渲染，原生箭头无法通过 Tab 进入（FINDINGS 87）。
      sortable: false,
      fixed: c.fixed,
      movable: !c.locked && !c.fixed,
      // 没人接 onColumnResize 时不让拖：受控宽度拖了会弹回，看起来像坏了
      resizable: props.onColumnResize !== undefined,
      align: c.numeric ? 'end' : 'start',
      cellClass: 'px-3',
      headerClass: 'px-3',
    }))
    // 勾选列固定在最左；表头与行内同一结构（44 宽、勾选框居中），上下对齐
    if (props.selection) list.unshift({ key: SELECT_KEY, title: '', width: 44, minWidth: 44, fixed: 'left', movable: false, resizable: false, cellClass: 'px-0', headerClass: 'px-0' })
    // 列头不写「操作」：每行里就是动作本身，泛泛的列名不带信息（NSH Design Guides「Let context carry context」）
    // 给了 rowActions 就常驻操作列：加载中、空结果时表头照样有它，数据回来其余列不左右挪（无行时宽 = 上次最宽或最小 72）
    if (props.rowActions) {
      // 不画列与列之间的竖线（tables-1：表格只有行线）；固定列滚动时的边界由 fixedEdge 的阴影交代
      const divider = ''
      list.push({ key: ACTIONS_KEY, title: '', width: actionsColumnWidth(), fixed: 'right', movable: false, resizable: false, cellClass: `px-2${divider}`, headerClass: `px-3${divider}` })
    }
    // 列加起来不满一屏：差额补给最后一个滚动列，右固定的「操作」列才会贴着右边、行线铺满（DataTable 的右固定列排在其余列之后，不会自己贴边）
    const room = viewportWidth()
    const total = list.reduce((sum, c) => sum + (c.width ?? 120), 0)
    const lastScrolling = list.map((c) => !c.fixed).lastIndexOf(true)
    if (room > total && lastScrolling >= 0) {
      const last = list[lastScrolling]
      list[lastScrolling] = { ...last, width: (last.width ?? 120) + room - total }
    }
    // 最后一列的右缘就是表格右缘（不满一屏时它被补宽到贴边）：列分隔线兼拖动线画在那里就成了外框，最后一列不给拖
    const tail = list[list.length - 1]
    if (tail && tail.key !== ACTIONS_KEY && tail.resizable) list[list.length - 1] = { ...tail, resizable: false }
    // 「操作」列前一列的右缘贴着操作列的左描边：拖动线画在它最后 1pt，表头就成了 2pt 粗线而表体只有 1pt，同样不给拖
    const beforeActions = tail?.key === ACTIONS_KEY ? list[list.length - 2] : undefined
    if (beforeActions && !beforeActions.fixed && beforeActions.resizable) list[list.length - 2] = { ...beforeActions, resizable: false }
    const leadIndex = leadIndexOf(list)
    const lead = leadIndex >= 0 ? list[leadIndex] : undefined
    // 首列的左内边距 = 页面边距（--space-panel）：表头、行内的第一列文字与上面的筛选栏、下面的页脚同一条左缘（tables-1：th / td 的 first:ps-5 与页脚 px-5 同值）
    if (lead) list[leadIndex] = { ...lead, cellClass: 'px-0', headerClass: 'pl-(--space-panel) pr-3' }
    return list
  })
  // 横向滚动时固定列浮起来：左边有列滚出去、右边还有列没露出来时，对应的固定区边缘加阴影（antd / Linear 的固定列做法）
  const visibleColumns = signal<{ start: number; end: number } | null>(null)
  // 范围是表格显示顺序里的列下标：左固定列排最前、右固定列排最后，滚动列夹在中间
  const scrollingSpan = () => {
    const list = columns()
    if (!list.length) return null
    const start = list.filter((c) => c.fixed === true || c.fixed === 'left').length
    const end = list.length - list.filter((c) => c.fixed === 'right').length
    return { first: start, end }
  }
  const shadowStart = computed(() => {
    const range = visibleColumns()
    const span = scrollingSpan()
    return range !== null && span !== null && range.start > span.first
  })
  const shadowEnd = computed(() => {
    const range = visibleColumns()
    const span = scrollingSpan()
    return range !== null && span !== null && range.end < span.end
  })
  const overflowX = computed(() => shadowStart() || shadowEnd())
  // 阴影竖条的位置：固定列宽度之和，紧贴分隔线（左侧 fixedEdge 画在固定区最后 1pt 上）；有固定列没给宽度时不画，只留分隔线
  const fixedWidth = (side: 'start' | 'end'): number | null => {
    const list = columns().filter((c) => (side === 'end' ? c.fixed === 'right' : c.fixed === true || c.fixed === 'left'))
    if (!list.length || list.some((c) => c.width === undefined || c.width === null)) return null
    return list.reduce((sum, c) => sum + (c.width ?? 0), 0)
  }
  // 表头补线的 x：与表体 fixedEdge 同位（固定列宽之和 − 1）。最后一个左固定列可拖宽时表头右缘已有拖动线，不再叠
  const headerEdgeLeft = (): number | null => {
    const list = columns().filter((c) => c.fixed === true || c.fixed === 'left')
    const width = fixedWidth('start')
    if (width === null || list[list.length - 1]?.resizable) return null
    return width - 1
  }
  const leadKey = () => {
    const list = columns()
    return list[leadIndexOf(list)]?.key
  }
  let table: DataTableRef | null = null
  // 首屏加载超过 SKELETON_DELAY 才出骨架；重查保留可读的旧结果。
  const skeletonShown = delayed(() => props.loading === true && rows().length === 0)

  let lastPage = untracked(() => props.pager?.page)
  effect(() => {
    const page = props.pager?.page
    if (page === lastPage) return
    lastPage = page
    untracked(() => {
      state.active.set(null)
      state.topRow.set(0)
      // 空结果（0 行）时 scrollToRow(0) 越界，DataTable 会在控制台报 out of range
      if (rows().length > 0) table?.scrollToRow(0, false)
    })
  })
  let lastRows = untracked(rows)
  effect(() => {
    const next = rows()
    if (next === lastRows) return
    lastRows = next
    untracked(() => state.selected.set([]))
  })

  const open = (index: number) => {
    const row = untracked(rows)[index]
    if (row !== undefined) props.onOpen?.(row, index)
  }
  const move = (delta: number) => {
    const count = untracked(rows).length
    if (!count) return
    const current = untracked(state.active)
    const next = current === null ? 0 : Math.max(0, Math.min(count - 1, current + delta))
    state.active.set(next)
    table?.scrollToRow(next, false)
    // 详情开着（与表格并排）时，换行即换详情
    if (untracked(() => (props.opened ?? -1) >= 0) && next !== current) open(next)
  }
  const toggle = (index: number) => {
    if (!selectable(index)) return
    state.selected.update((list) => (list.includes(index) ? list.filter((i) => i !== index) : [...list, index]))
  }
  const selectableIndices = () => rows().flatMap((_, i) => (selectable(i) ? [i] : []))
  const allChecked = () => selectableIndices().length > 0 && selectableIndices().every((i) => state.selected().includes(i))
  const press = (e: DataTablePress) => {
    if (props.selection && (e.platform || e.shift)) {
      const anchor = untracked(state.active) ?? e.row
      if (e.shift) {
        const [from, to] = anchor < e.row ? [anchor, e.row] : [e.row, anchor]
        state.selected.set(Array.from({ length: to - from + 1 }, (_, i) => from + i).filter(selectable))
      } else toggle(e.row)
      state.active.set(e.row)
      return
    }
    state.active.set(e.row)
    // 单击只选中，双击或回车才打开；详情已开着时单击换行即换详情（同方向键）
    if (e.clicks >= 2 || untracked(() => (props.opened ?? -1) >= 0)) open(e.row)
  }

  // ↑↓ ⏎：arrowKeys="focus" 时只在焦点在表格里时绑；库里有浮层开着（筛选下拉、每页条数、行操作菜单）时解绑，让浮层里的列表收键；关掉后重新绑上。
  // 所在页面隐藏（保活）时也解绑，隐藏的表格不跟着当前页面换行
  const focusInside = signal(false)
  const gridFocus = signal(false)
  const active = useActive()
  /**
   * 焦点进表格时没有当前行（Tab / Shift+Tab 落进来），就把第一行设成当前行：焦点指示落在行上（淡品牌底），不在内容上叠整块焦点框
   * （component-standard §15 D1 D2；同 WAI-ARIA grid「进入时焦点落在第一格」）。推到下一拍再看：指针按下进来时，DataTable 在按下那一刻
   * 已经选了被按的行，这时当前行不再为空，不会先闪第一行
   */
  const enterWithoutRow = () => {
    setTimeout(() => {
      if (untracked(gridFocus) && untracked(state.active) === null && untracked(rows).length > 0) state.active.set(0)
    }, 0)
  }
  effect(() => {
    if (!gridFocus() || !active() || popupOpen()) return
    // 行模式的 Tab 交回系统遍历；方向键仍用于表格导航（FINDINGS 92）。
    const leave = () => table?.blur()
    return keymap.bind({ tab: leave, 'shift+tab': leave }, { when: 'notEditing', overFocused: true, passThrough: true })
  })
  effect(() => {
    if (popupOpen() || !active() || props.keyboard === false) return
    if (props.arrowKeys !== 'page' && !focusInside()) return
    return keymap.bind(
      {
        up: () => move(-1),
        down: () => move(1),
        enter: () => {
          const index = untracked(state.active)
          if (index !== null) open(index)
        },
      },
      { when: 'notEditing' },
    )
  })

  /**
   * 行底：打开详情的行与勾选的行都是中性 selected-tint（ADR 0028：选中不带品牌色）；键盘当前行（DataTable 的 selection）与右键指向的行（rowActive）由 classes 给 selected-tint。
   * 不画竖条之类的装饰（2026-11-27 用户定：竖条是 AI 味），打开着的行靠整行底色认
   */
  const rowClasses = computed(() => {
    const picked = new Set(state.selected())
    const opened = props.opened ?? -1
    return rows().map((_, i) => (i === opened || picked.has(i) ? 'bg-selected-tint' : ''))
  })
  /** 勾选列的格子（表头与行内同一结构）：44 宽里居中 */
  const selectCell = (content: JSX.Element) => <View class="flex-1 flex-row items-center justify-center">{content}</View>
  const leadCell = (row: number, padding: string, content: JSX.Element) => (
    <View class={`flex-1 min-w-0 flex-row items-center ${padding}`}>{content}</View>
  )
  const textClass = () => (dense() ? TEXT_SIZE.small : TEXT_SIZE.body)
  /**
   * 全文提示只挂在放不下的文字上（会被截断 / 夹行的那些；component-standard §6）：按列宽减格子内边距 24 粗估。
   * NSH 量不到 Text 是否真被截断，estimateTextWidth 偏窄，留 15% 余量宁可多挂；列没给宽度时照旧挂
   */
  const cellTip = (text: string, column: number, lines: number) => {
    const width = columns()[column]?.width
    if (width != null && estimateTextWidth(text, dense() ? 12 : 13) * 1.15 <= (width - 24) * lines) return undefined
    return textTooltip(text)
  }
  const maxLines = () => props.columns.reduce((max, c) => Math.max(max, c.lines ?? 1), 1)
  /**
   * 行高随密度种子（ADR 0015）：单行 = control-h-lg（默认 36）、dense = control-h-md（32）；两行 48、三行 64
   * 加同样的密度偏移。表头同理（40 / dense 32 加偏移）。DataTable 要数字，运行时从 token 读
   */
  const densityShift = () => (Number(token('control-h-lg')) || 36) - 36
  // 默认行高 44（Panelo tables-1 的表格视图 h-11）：一行一条记录，行间有呼吸；dense 32 给嵌在面板里的小表
  const rowHeight = () => (maxLines() >= 3 ? 64 : maxLines() === 2 ? 48 : dense() ? 32 : 44) + densityShift()
  const headerHeight = () => (dense() ? 32 : 40) + densityShift()
  const emptyView = () =>
    props.onClearFilters ? (
      <EmptyState
        testID={`${id()}-empty`}
        size="sm"
        icon="search"
        title={uiText('ui.table.empty_filtered')}
        description={uiText('ui.table.empty_filtered_hint')}
        action={
          <Button testID={`${id()}-empty-clear`} size="xs" variant="secondary" onPress={() => props.onClearFilters?.()}>
            {uiText('ui.filter.clear')}
          </Button>
        }
      />
    ) : (
      <EmptyState testID={`${id()}-empty`} size="sm" icon="clipboard-list" title={props.emptyTitle ?? uiText('ui.common.no_data')} description={props.emptyDescription} />
    )
  const selectionBar = () => !props.pager && !!props.selection && state.selected().length > 0
  const updatingLine = () => props.loading === true && !props.pager
  /** content 档的总高：根节点的顶线 + 表头 + 行（空表是空态）+ 横向滚动条让位 + 更新提示 + 分页条 / 批量条 */
  const contentHeight = () => {
    const filtered = !!props.onClearFilters
    const empty = EMPTY_BODY + (filtered || props.emptyDescription ? EMPTY_DESCRIPTION : 0) + (filtered ? EMPTY_ACTION : 0)
    const body = rows().length > 0 ? rows().length * rowHeight() : empty
    const gutter = rows().length > 0 && overflowX() ? SCROLLBAR_GUTTER : 0
    const footer = props.pager || selectionBar() ? PAGER_HEIGHT : 0
    return (props.borderTop === false ? 0 : 1) + headerHeight() + body + gutter + (updatingLine() ? UPDATING_HEIGHT : 0) + footer
  }
  const selectedRows = () => state.selected().flatMap((i) => (i in rows() ? [rows()[i] as Row] : []))
  const contextMenu = (e: DataTableContextMenu) => {
    const at = { x: e.x, y: e.y }
    if (e.row === null || e.row === undefined) {
      const key = e.column === null || e.column === undefined ? undefined : untracked(columns)[e.column]?.key
      if (key && untracked(columnOf).get(key)?.sortable) props.onHeaderContextMenu?.(key, at)
      return
    }
    const row = untracked(rows)[e.row]
    if (row === undefined || !props.onRowContextMenu) return
    state.active.set(e.row)
    props.onRowContextMenu(row, e.row, at)
    table?.clearMenuTarget()
  }

  return (
    <View
      testID={`${id()}-table`} role="group" accessibilityState={{ busy: props.loading === true }}
      class="min-h-0"
      classList={{ 'flex-1': props.sizing !== 'content', 'border-t border-border': props.borderTop !== false }}
      style={props.sizing === 'content' ? { height: contentHeight() } : undefined}
      onFocusIn={() => focusInside.set(true)} onFocusOut={() => focusInside.set(false)}>
      <View class="relative flex-1 min-h-0"
        onFocusIn={() => {
          gridFocus.set(true)
          enterWithoutRow()
        }}
        onFocusOut={() => gridFocus.set(false)}
        onLayout={(e) => {
          // 所在页面隐藏（保活）时收到的是 0 尺寸，不据此重算列宽与骨架行数
          if (e.bounds.size.width === 0 || e.bounds.size.height === 0) return
          viewportWidth.set(Math.floor(e.bounds.size.width))
          viewportHeight.set(Math.floor(e.bounds.size.height))
        }}
      >
      <DataTable
        testID={`${id()}-data-table`}
        ref={(node) => {
          table = node
          const top = untracked(state.topRow)
          if (top > 0) setTimeout(() => { if (top < untracked(rows).length) node.scrollToRow(top, false) }, 0)
        }}
        class="flex-1"
        accessibilityLabel={tableName()}
        columns={columns()}
        data={rows()}
        rowHeight={rowHeight()}
        headerHeight={headerHeight()}
        fontSize={dense() ? 12 : 13}
        columnSelectable={false}
        selectOnModifierPress={!props.selection}
        selection={state.active() === null ? null : { row: state.active() }}
        rowClasses={rowClasses()}
        loading={props.loading === true}
        verticalScrollbar={props.verticalScrollbar ?? null}
        onRowPress={press}
        onSelectionChange={(e) => state.active.set(e.selection?.row ?? null)}
        onRowActivate={(e) => { if (active() && !popupOpen() && props.keyboard !== false) open(e.row) }}
        onColumnMove={(e) => props.onColumnMove?.(e.order.filter((key) => key !== SELECT_KEY && key !== ACTIONS_KEY))}
        onColumnResize={(e) => {
          if (e.key !== SELECT_KEY && e.key !== ACTIONS_KEY) props.onColumnResize?.(e.key, e.width)
        }}
        onVisibleRowsChange={(e) => state.topRow.set(e.range.start)}
        onVisibleColumnsChange={(e) => visibleColumns.set({ start: e.range.start, end: e.range.end })}
        onContextMenu={contextMenu}
        renderHeaderCell={(cell) => {
          if (cell.key === SELECT_KEY) {
            const mixed = () => !allChecked() && state.selected().length > 0
            return selectCell(
              <CheckBox
                testID={`${id()}-select-all`}
                label={uiText('ui.common.select_all')}
                checked={allChecked()}
                mixed={mixed()}
                disabled={selectableIndices().length === 0}
                onChange={(checked) => state.selected.set(checked ? selectableIndices() : [])}
              />,
            )
          }
          const column = () => columnOf().get(cell.key)
          const help = column()?.help
          const direction = () => props.sort?.key === cell.key ? props.sort.direction : undefined
          let sortButton: ViewRef | undefined
          const toggleSort = () => {
            const current = direction()
            props.onSortChange?.(current === 'descending' ? null : { key: cell.key, direction: current === 'ascending' ? 'descending' : 'ascending' })
            sortButton?.focus()
          }
          // 数字列表头与单元格一样靠右
          return (
            <View class="flex-1 min-w-0 flex-row items-center gap-1" classList={{ 'justify-end': columnOf().get(cell.key)?.numeric === true }}>
              <If
                when={column()?.sortable}
                else={
                  <Text class={`shrink truncate ${TEXT_SIZE.small} font-medium text-muted-foreground`}>{cell.title}</Text>
                }
              >
                {/* 可排序的列头：标题和箭头是同一个按钮（tables-1：h-7、圆角 7、左右 6、负外边距 6 让文字仍对齐列的左缘），点标题就排序；
                    未排序时箭头退到一半，排着序的那一列标题与箭头都是前景色 */}
                <View
                  role="button"
                  testID={`sort:${cell.key}`}
                  ref={(node) => { sortButton = node }}
                  disabled={!props.onSortChange}
                  accessibilityLabel={uiText(direction() === 'ascending' ? 'ui.table.sort_ascending' : direction() === 'descending' ? 'ui.table.sort_descending' : 'ui.table.sort_none', [cell.title])}
                  tooltip={textTooltip(uiText(direction() === 'ascending' ? 'ui.table.sort_ascending' : direction() === 'descending' ? 'ui.table.sort_descending' : 'ui.table.sort_none', [cell.title]))}
                  onPress={toggleSort}
                  class={`group shrink min-w-0 h-6 -mx-1.5 px-1.5 rounded-sm flex-row items-center gap-1 ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint disabled:opacity-40 ${FOCUS_RING} ${POINTER}`}
                >
                  <Text class={`shrink truncate ${TEXT_SIZE.small} font-medium ${TRANSITION.color}`} classList={{ 'text-foreground': !!direction(), 'text-muted-foreground group-hover:text-foreground': !direction() }}>
                    {cell.title}
                  </Text>
                  <View classList={{ 'opacity-50 group-hover:opacity-100': !direction() }}>
                    <Icon name={direction() === 'ascending' ? 'chevron-up' : direction() === 'descending' ? 'chevron-down' : 'chevrons-up-down'} size={14} color={direction() ? 'foreground' : 'muted-foreground'} />
                  </View>
                </View>
              </If>
              <If when={help}>{(text) => <HelpTip text={text()} testID={`${id()}-help-${cell.key}`} />}</If>
            </View>
          )
        }}
        renderCell={(cell) => {
          const row = rows()[cell.row]
          if (cell.key === SELECT_KEY) {
            return selectCell(
              <CheckBox
                testID={`${id()}-select-${cell.row}`}
                // 读屏名带行号（「选择第 2 行」）：每行都叫「选择」听不出是哪一行（2026-11-27 组件交互复评）
                label={uiText('ui.table.select_row_n', [cell.row + 1])}
                checked={state.selected().includes(cell.row)}
                disabled={!selectable(cell.row)}
                onChange={() => {
                  toggle(cell.row)
                  state.active.set(cell.row)
                }}
              />,
            )
          }
          if (cell.key === ACTIONS_KEY)
            return (
              <RowActionsCell actions={actionLists()[cell.row] ?? []} inline={props.inlineActions} testID={`${id()}-action-${cell.row}`} />
            )
          const column = columnOf().get(cell.key)
          // 列的轻重（ADR 0027，Panelo 表格：首列 500、其余 foreground/70）：一行里先看到名字，其余列不抢
          const tone = column?.tone ?? (cell.key === leadKey() ? 'primary' : 'secondary')
          const toneClass = tone === 'primary' ? 'text-foreground font-medium' : tone === 'muted' ? 'text-muted-foreground' : 'text-text-secondary'
          const content =
            row !== undefined && column?.render ? (
              column.render(row, cell.row)
            ) : (column?.lines ?? 1) >= 2 ? (
              <Text class={`w-full min-w-0 ${toneClass} ${textClass()}`} classList={{ 'line-clamp-2': column?.lines === 2, 'line-clamp-3': column?.lines === 3, 'tabular-nums': column?.numeric === true }} tooltip={cellTip(cell.text, cell.column, column?.lines ?? 1)}>
                {cell.text}
              </Text>
            ) : (
              // 宽度要收在格子内边距以内，truncate 才出省略号；否则文字溢出后被格子硬裁，贴着下一列
              <Text class={`shrink min-w-0 truncate ${toneClass} ${textClass()}`} classList={{ 'tabular-nums': column?.numeric === true }} tooltip={cellTip(cell.text, cell.column, 1)}>
                {cell.text}
              </Text>
            )
          // 内容一律包进一个收在格子内边距以内的行：格子本身不约束子节点宽度，不包的话 truncate 量不到边界，
          // 文字溢出后被格子硬裁、贴着下一列。数字列在这一层靠右（列的 align 只管默认文字）
          const aligned = (
            <View class="flex-1 min-w-0 flex-row items-center" classList={{ 'justify-end': column?.numeric === true }}>
              {content}
            </View>
          )
          return cell.key === leadKey() ? leadCell(cell.row, 'pl-(--space-panel) pr-3', aligned) : aligned
        }}
        empty={props.empty ?? emptyView()}
        loadingView={
          <If when={skeletonShown()} else={<View />}>
            <TableSkeleton
              testID={`${id()}-table-loading`}
              header={props.columns.length > 0 ? null : headerHeight()}
              row={rowHeight()}
              count={props.pager?.pageSize ?? 8}
              height={props.columns.length > 0 ? viewportHeight() - headerHeight() : viewportHeight()}
              width={viewportWidth()}
              columns={props.columns.length > 0 ? columns() : []}
            />
          </If>
        }
        classes={{
          root: 'bg-background',
          // 贴合内容的卡片表格：分隔线画在行顶，最后一行下面不画线，横向滚动条的让位与卡片底边连成内边距，不像多出一截空表尾
          header: props.sizing === 'content' && rows().length > 0 ? 'bg-surface' : 'bg-surface border-b border-border',
          headerCell: `${TEXT_SIZE.small} text-muted-foreground font-medium`,
          // 上下各 1pt 常驻（分隔线一边、另一边透明）：选中只换颜色不换线宽，行高固定时内容区不缩、文字不下移
          row: `${props.sizing === 'content' ? 'border-y border-t-border border-b-transparent' : 'border-y border-t-transparent border-b-border'} ${props.onOpen ? POINTER : ''}`,
          rowHover: 'bg-hover-tint',
          // 键盘当前行（回车将打开的行）：只换淡品牌底，不画上下描边——复合控件的当前项只用底色（component-standard §15 D1 D2），
          // 同 macOS 表格：有焦点时当前行是强调色淡底，焦点离开后退成中性灰（selected-tint），仍看得出停在哪一行。批量勾选仍用勾选框，已打开详情是整行 selection 底。
          rowSelected: gridFocus() ? 'bg-selection' : 'bg-selected-tint',
          rowActive: 'bg-selected-tint',
          cell: `text-foreground ${textClass()}`,
          // 没有行时固定列的分隔线会从表头一直画穿空态，空表不画
          fixedEdge: rows().length === 0 ? 'bg-transparent' : 'bg-border',
          // 列右缘的拖动线平时不画（tables-1：表头没有竖线），悬停 / 拖动才出现 2pt brand-strong（非文本指示 ≥ 3:1，与侧栏拖动条一致）。
          // 接指针的是比线宽的拖动带（group），线自己只有 1pt：用 hover: 只在指针正压在线上时才变色，要用 group-hover（NSH 文档写法）
          resizeHandle: 'w-px bg-transparent group-hover:w-0.5 group-hover:bg-brand-strong group-active:w-0.5 group-active:bg-brand-strong',
          moveIndicator: 'bg-text-tertiary',
        }}
      />
      <If when={rows().length > 0 ? fixedWidth('start') : null}>
        {(offset) => <EdgeShadow side="start" offset={offset()} shown={shadowStart()} />}
      </If>
      <If when={headerEdgeLeft()}>{(left) => <HeaderEdge left={left()} height={dense() ? 32 : 40} />}</If>
      <If when={rows().length > 0 ? fixedWidth('end') : null}>
        {(offset) => <EdgeShadow side="end" offset={offset()} shown={shadowEnd()} />}
      </If>
      </View>
      <If when={updatingLine()}>
        <Text accessibilityLiveRegion="polite" class={`h-6.5 px-3 py-1 ${TEXT_SIZE.small} text-muted-foreground`}>{uiText('ui.table.updating')}</Text>
      </If>
      <If when={selectionBar()}>
        <View class="flex-row items-center h-12 px-5 border-t border-border">
          <SelectionBar actions={props.selection?.actions(selectedRows()) ?? []} count={state.selected().length} onClear={() => state.selected.set([])} />
        </View>
      </If>
      <If when={props.pager}>
        <Pager
          testID={id()}
          page={props.pager?.page ?? 1}
          pageSize={props.pager?.pageSize ?? 20}
          pageSizes={props.pager?.pageSizes}
          total={props.pager?.total}
          hasNext={props.pager?.hasNext}
          compact={props.pager?.compact}
          updatedAt={props.pager?.updatedAt}
          updating={props.pager?.updating || props.loading === true}
          onPage={(page) => props.pager?.onPage(page)}
          onPageSize={(size) => props.pager?.onPageSize?.(size)}
          leading={
            props.selection && state.selected().length > 0 ? (
              <SelectionBar actions={props.selection.actions(selectedRows())} count={state.selected().length} onClear={() => state.selected.set([])} />
            ) : undefined
          }
        />
      </If>
    </View>
  )
}
