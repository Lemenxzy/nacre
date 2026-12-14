import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { Button } from '../Button'
import { formatCount } from '../format'
import { Icon } from '../Icon'
import { uiText } from '../../text'
import { TEXT_SIZE } from '../textSize'
import { present, slot } from '../slot'

export type LoadMoreProps = {
  /** 服务端还有没加载的行：滚到离最后一行 threshold 行以内时调 onLoadMore */
  hasMore: boolean
  /** 正在追加下一批：底栏出「加载中」，表格不进加载态，已加载的行照常滚动、点选 */
  loading?: boolean
  /** 上一批追加失败：不再自动追加，底栏出「加载失败」与重试 */
  failed?: boolean
  onLoadMore: () => void
  /** 离最后一行还剩几行就追加，默认 20（DataTable 的默认值） */
  threshold?: number
  /** 服务端的总条数；不知道总数时（模板 ignore_count）不给，底栏只写已加载多少条 */
  total?: number
  /** 上次加载成功的时间（毫秒）：底栏左侧「更新于 HH:mm:ss」 */
  updatedAt?: number | null
  /** 正在重查：底栏左侧「数据更新中」 */
  updating?: boolean
}

const pad = (n: number) => String(n).padStart(2, '0')
const clockTime = (ms: number) => {
  const d = new Date(ms)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/**
 * 滚动追加的表格底栏，替代分页条，几何同 Pager（48 高、上移 1pt 压住表格底边）：
 * 左侧是批量条或更新时间，右侧是追加状态（加载中 / 加载失败与重试）和「已加载 N / 共 M 条」
 */
export function LoadMoreBar(props: LoadMoreProps & { loaded: number; leading?: JSX.Element; testID: string }) {
  const leading = slot(() => props.leading)
  const countText = () =>
    props.total === undefined
      ? uiText('ui.table.loaded_count', { loaded: formatCount(props.loaded) })
      : uiText('ui.table.loaded_of_total', { loaded: formatCount(props.loaded), total: formatCount(props.total) })
  return (
    <View testID={`${props.testID}-load-more`} class="flex-row items-center h-12 -mt-px px-(--space-panel) gap-3 border-t border-border">
      <View class="flex-1 min-w-0 flex-row items-center">
        <If
          when={present(leading())}
          else={
            <If when={props.updating || props.updatedAt}>
              <View testID={`${props.testID}-updated`} class="shrink min-w-0 flex-row items-center gap-1">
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
          {leading() as JSX.Element}
        </If>
      </View>
      <If when={props.failed}>
        <View class="shrink-0 flex-row items-center gap-2">
          <Text testID={`${props.testID}-load-more-failed`} accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-muted-foreground`}>
            {uiText('ui.retry.load_failed')}
          </Text>
          <Button testID={`${props.testID}-load-more-retry`} size="xs" variant="outline" icon="refresh" onPress={() => props.onLoadMore()}>
            {uiText('ui.retry.action')}
          </Button>
        </View>
      </If>
      <If when={props.loading && !props.failed}>
        <View testID={`${props.testID}-loading-more`} class="shrink-0 flex-row items-center gap-1">
          <Icon name="loader" size={12} color="muted-foreground" />
          <Text accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-muted-foreground`}>{uiText('ui.panel_loading.label')}</Text>
        </View>
      </If>
      <Text testID={`${props.testID}-loaded`} class={`shrink-0 text-right ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
        {countText()}
      </Text>
    </View>
  )
}
