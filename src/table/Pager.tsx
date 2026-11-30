import { Text, View, cleanup, effect, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { formatCount } from '../format'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { uiText } from '../../text'
import { SelectMenu } from '../SelectMenu'
import { SelectTrigger } from '../SelectTrigger'
import { FOCUS_RING, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE } from '../textSize'

export type PagerProps = {
  page: number
  pageSize: number
  pageSizes?: readonly number[]
  /** 不知道总数时（模板 ignore_count）不给，用 hasNext 推页数 */
  total?: number
  hasNext?: boolean
  onPage: (page: number) => void
  onPageSize?: (size: number) => void
  /** 只有上一页 / 下一页（右栏这类窄处） */
  compact?: boolean
  /** 底栏左侧（勾选后的批量条）；不给时左侧显示数据更新时间 */
  leading?: JSX.Element
  /** 上次加载成功的时间（毫秒）：「更新于 HH:mm:ss」 */
  updatedAt?: number | null
  /** 正在重查：「数据更新中…」 */
  updating?: boolean
  testID?: string
}

const pad = (n: number) => String(n).padStart(2, '0')
const clockTime = (ms: number) => {
  const d = new Date(ms)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/** 与原语 visiblePages=7 的窗口相同，省略的页码没有原生可访问节点。 */
function visiblePages(current: number, total: number): number[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const start = Math.max(2, Math.min(total - 3, current - 2))
  const end = Math.min(total - 1, Math.max(4, current + 2))
  return [1, ...Array.from({ length: end - start + 1 }, (_, i) => start + i), total]
}

/** 窄于它（表格与详情并排时的列表栏）自动换成紧凑形态：只留上一页 / 第 N 页 / 下一页 */
const COMPACT_BELOW = 600

/** 底栏：左侧批量条，右侧总计 N 条 · 页码 · 每页条数（layout.md §4）；只有一页时不出页码 */
export function Pager(props: PagerProps) {
  const id = () => props.testID ?? 'record'
  const width = signal(0)
  const compact = () => props.compact === true || (width() > 0 && width() < COMPACT_BELOW)
  const known = () => props.total !== undefined
  const totalPages = () => (known() ? Math.max(1, Math.ceil((props.total ?? 0) / props.pageSize)) : props.page + (props.hasNext ? 1 : 0))
  const pages = () => visiblePages(props.page, totalPages())
  let previous: ViewRef | undefined
  let next: ViewRef | undefined
  const pageRefs = new Map<number, ViewRef>()
  const follow = signal<number | null>(null)
  const step = (page: number) => {
    follow.set(page === 1 || page === totalPages() ? page : null)
    props.onPage(page)
  }
  effect(() => {
    const target = follow()
    if (target === null || target !== props.page) return
    follow.set(null)
    if (target !== 1 && target !== totalPages()) return
    const destination = compact() ? (target === 1 ? next : previous) : pageRefs.get(target)
    destination?.focus()
  })
  return (
    <View testID={`${id()}-pager`} class="flex-row items-center h-12 px-(--space-panel) gap-3 border-t border-border" onLayout={(e) => width.set(e.bounds.size.width)}>
      <View class="flex-1 min-w-0 flex-row items-center">
        <If
          when={props.leading}
          else={
            <If when={props.updating || props.updatedAt}>
              <View testID={`${id()}-updated`} class="shrink min-w-0 flex-row items-center gap-1">
                <If when={!props.updating}>
                  <Icon name="check" size={12} color="muted-foreground" />
                </If>
                <Text accessibilityLiveRegion="polite" class={`shrink min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
                  {props.updating ? uiText('ui.table.updating') : uiText('ui.table.updated_at', [clockTime(props.updatedAt ?? 0)])}
                </Text>
              </View>
            </If>
          }
        >
          {props.leading}
        </If>
      </View>
      <If when={!compact() && known() && (props.total ?? 0) > 0}>
        <Text testID={`${id()}-total`} class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
          {uiText('ui.table.total_items', { value: formatCount(props.total ?? 0) })}
        </Text>
      </If>
      <If when={totalPages() > 1}>
        <View
          testID={`${id()}-pagination`}
          role="navigation"
          accessibilityLabel={uiText('ui.table.pager')}
          class="flex-row items-center gap-0.5"
        >
          <IconButton viewRef={(node) => { previous = node }} icon="chevron-left" label={uiText('ui.table.previous_page')} disabled={props.page <= 1} onPress={() => step(props.page - 1)} />
          <If when={compact()} else={
            <Each of={pages()} key={(page) => page}>
              {(page, index) => {
                const number = page()
                cleanup(() => pageRefs.delete(number))
                return (
                <>
                  <If when={index() > 0 && page() - pages()[index() - 1]! > 1}>
                    <Text class={`w-7 text-center ${TEXT_SIZE.small} text-muted-foreground`}>…</Text>
                  </If>
                  <View role="button" accessibilityLabel={uiText('ui.table.page_index', [page()])}
                    accessibilityState={{ selected: props.page === page(), current: props.page === page() ? 'page' : false }}
                    ref={(node) => pageRefs.set(number, node)}
                    onPress={() => { if (page() !== props.page) props.onPage(page()) }}
                    class={`${TRANSITION.color} min-w-7 h-7 px-1.5 rounded-md border items-center justify-center ${FOCUS_RING} ${POINTER}`}
                    // 当前页常亮、不挂 hover（NSH 的 hover 是替换底色，会把当前页的 secondary 换成淡悬停底，component-standard §3）
                    classList={{ 'bg-secondary border-control-border': props.page === page(), 'border-transparent hover:bg-hover-tint active:bg-selected-tint': props.page !== page() }}>
                    <Text class={`${TEXT_SIZE.small} tabular-nums`} classList={{ 'text-foreground': props.page === page(), 'text-text-secondary': props.page !== page() }}>{String(page())}</Text>
                  </View>
                </>
                )
              }}
            </Each>
          }>
            <Text testID={`${id()}-page`} class={`px-2 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
              {uiText('ui.table.page_index', [props.page])}
            </Text>
          </If>
          <IconButton viewRef={(node) => { next = node }} icon="chevron-right" label={uiText('ui.table.next_page')} disabled={props.page >= totalPages()} onPress={() => step(props.page + 1)} />
        </View>
      </If>
      <If when={!compact() && props.onPageSize && (props.pageSizes?.length ?? 0) > 1}>
        <SelectMenu
          testID={`${id()}-page-size-select`}
          accessibilityLabel={uiText('ui.table.page_size', [props.pageSize])}
          options={(props.pageSizes ?? []).map((size) => ({ value: String(size), label: uiText('ui.table.page_size', [size]) }))}
          value={String(props.pageSize)}
          placement="top"
          minWidth={120}
          searchable={false}
          onChange={(value) => props.onPageSize?.(Number(value))}
          trigger={(open) =><SelectTrigger expanded={open()} testID={`${id()}-page-size`} variant="filled" size="sm" value={uiText('ui.table.page_size', [props.pageSize])} />}
        />
      </If>
    </View>
  )
}
