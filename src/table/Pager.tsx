import { Text, View, effect, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { formatCount } from '../format'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { uiText } from '../../text'
import { SelectMenu } from '../SelectMenu'
import { SelectTrigger } from '../SelectTrigger'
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

/** 窄于它（表格与详情并排时的列表栏）自动换成紧凑形态：只留上一页 / 第 N 页 / 下一页 */
const COMPACT_BELOW = 600

/** 底栏（Panelo tables-1）：左侧批量条或更新时间，右侧每页条数 · 范围与总数 · 上一页「N / M」下一页；只有一页时不出翻页 */
export function Pager(props: PagerProps) {
  const id = () => props.testID ?? 'record'
  const width = signal(0)
  const compact = () => props.compact === true || (width() > 0 && width() < COMPACT_BELOW)
  const known = () => props.total !== undefined
  const totalPages = () => (known() ? Math.max(1, Math.ceil((props.total ?? 0) / props.pageSize)) : props.page + (props.hasNext ? 1 : 0))
  let previous: ViewRef | undefined
  let next: ViewRef | undefined
  const follow = signal<number | null>(null)
  const step = (page: number) => {
    follow.set(page === 1 || page === totalPages() ? page : null)
    props.onPage(page)
  }
  // 翻到首页 / 末页时，按下的那颗钮变成禁用：把焦点交给另一颗，键盘不丢位置
  effect(() => {
    const target = follow()
    if (target === null || target !== props.page) return
    follow.set(null)
    if (target !== 1 && target !== totalPages()) return
    const destination = target === 1 ? next : previous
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
      {/* 页脚照 Panelo tables-1：每页条数是无底的文字触发器，后面是「1–20 / 总计 120 条」的范围，最右是上一页、「1 / 6」、下一页；不排页码钮 */}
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
          trigger={(open) =><SelectTrigger expanded={open()} testID={`${id()}-page-size`} variant="ghost" size="sm" value={uiText('ui.table.page_size', [props.pageSize])} />}
        />
      </If>
      <If when={!compact() && known() && (props.total ?? 0) > 0}>
        <View class="shrink-0 flex-row items-center gap-1">
          <Text testID={`${id()}-range`} class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
            {`${(props.page - 1) * props.pageSize + 1}–${Math.min(props.total ?? 0, props.page * props.pageSize)} /`}
          </Text>
          <Text testID={`${id()}-total`} class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
            {uiText('ui.table.total_items', { value: formatCount(props.total ?? 0) })}
          </Text>
        </View>
      </If>
      <If when={totalPages() > 1}>
        <View
          testID={`${id()}-pagination`}
          role="navigation"
          accessibilityLabel={uiText('ui.table.pager')}
          class="flex-row items-center gap-0.5"
        >
          <IconButton testID={`${id()}-prev`} viewRef={(node) => { previous = node }} icon="chevron-left" label={uiText('ui.table.previous_page')} disabled={props.page <= 1} onPress={() => step(props.page - 1)} />
          <Text testID={`${id()}-page`} accessibilityLabel={uiText('ui.table.page_index', [props.page])} accessibilityLiveRegion="polite" class={`min-w-10 px-1 text-center ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
            {/* 不知道总数（只有「还有下一页」）时没有分母，写「第 N 页」 */}
            {known() ? `${props.page} / ${totalPages()}` : uiText('ui.table.page_index', [props.page])}
          </Text>
          <IconButton testID={`${id()}-next`} viewRef={(node) => { next = node }} icon="chevron-right" label={uiText('ui.table.next_page')} disabled={props.page >= totalPages()} onPress={() => step(props.page + 1)} />
        </View>
      </If>
    </View>
  )
}
