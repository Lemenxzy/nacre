import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { TEXT_SIZE } from './textSize'

/** 节点圆点的颜色：default 次要字色；strong 主题强调色 brand-strong（最新一条 / 当前进展，带出主题，对白底 ≥ 3:1，component-standard §15 D3）；muted 三级字色；subtle 空心圈（control-border 描边，对底 ≥ 3:1；不抢眼的历史，靠空心而不是浅色区分）；success / warning / destructive 状态 */
export type TimelineMarker = 'default' | 'strong' | 'muted' | 'subtle' | 'success' | 'warning' | 'destructive'

export type TimelineItem = {
  id: string
  /** 时间（已格式化），在正文上方一行 11pt 灰字 */
  time?: string
  marker?: TimelineMarker
  /** 正文；纯文字按 12pt 前景色排，要多行、标签、强调时传 JSX（首行用 text-small 和圆点对齐） */
  content: JSX.Element | string
  /** 进行中 / 当前所处的节点：圆点外加一圈同色细环，读屏报当前步骤（current: step） */
  current?: boolean
  testID?: string
}

export type TimelineProps = {
  /** 从上到下的顺序由调用方排（最新在顶或在底） */
  items: readonly TimelineItem[]
  /** sm（默认）：右栏，圆点与正文间 8、节点间 10；md：详情面板，间 12、节点间 12 */
  size?: 'sm' | 'md'
  testID?: string
}

const DOT: Record<TimelineMarker, string> = {
  default: 'bg-text-secondary',
  strong: 'bg-brand-strong',
  muted: 'bg-text-tertiary',
  subtle: 'bg-transparent border border-control-border',
  // 成功 / 警示点用状态点色（浅色压深到对白 ≥ 3:1；success / warning 原色只有 2.4 / 1.9:1，2026-11-27 组件交互复评）
  success: 'bg-presence-online',
  warning: 'bg-presence-break',
  destructive: 'bg-destructive',
}

/**
 * 当前项：圆点外加一圈同色细环（步骤条的「当前步」）——形状上和普通节点分开；原先的 25% 淡光晕对白底只有 1.24:1，看不出来
 */
const CURRENT_RING: Record<TimelineMarker, string> = {
  default: 'border-text-secondary',
  strong: 'border-brand-strong',
  muted: 'border-text-tertiary',
  subtle: 'border-control-border',
  success: 'border-presence-online',
  warning: 'border-presence-break',
  destructive: 'border-destructive',
}

/**
 * 时间轴：只管节点圆点和连线（末项无连线），正文由调用方给。圆点停在首行（有 time 时是时间行，否则是正文首行）的垂直中线上，
 * 正文多行时连线跟着拉长。
 */
export function Timeline(props: TimelineProps) {
  const md = () => props.size === 'md'
  return (
    <View testID={props.testID} role="list">
      <Each of={props.items} key={(item) => item.id}>
        {(item, index) => {
          const last = () => index() === props.items.length - 1
          const marker = () => item().marker ?? 'default'
          return (
            <View
              testID={item().testID}
              accessibilityState={item().current === true ? { current: 'step' } : undefined}
              class="flex-row"
              classList={{ 'gap-2': !md(), 'gap-3': md() }}
            >
              <View class="w-2.5 items-center">
                {/* 首行高：时间行 caption 14，正文 small 16；圆点在其中居中 */}
                <View class="w-2.5 items-center justify-center" classList={{ 'h-3.5': !!item().time, 'h-4': !item().time }}>
                  <View class="w-2.5 h-2.5 rounded-full items-center justify-center" classList={{ [`border-[1.5px] ${CURRENT_RING[marker()]}`]: item().current === true }}>
                    <View class={`w-1.5 h-1.5 rounded-full ${DOT[marker()]}`} />
                  </View>
                </View>
                <If when={!last()}>
                  <View class="flex-1 w-px mt-0.5 bg-border" />
                </If>
              </View>
              <View class="flex-1 min-w-0 gap-0.5" classList={{ 'pb-2.5': !last() && !md(), 'pb-3': !last() && md() }}>
                <If when={item().time}>
                  <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{item().time ?? ''}</Text>
                </If>
                <If when={typeof item().content === 'string'} else={item().content as JSX.Element}>
                  <Text class={`${TEXT_SIZE.small} text-foreground`}>{item().content as string}</Text>
                </If>
              </View>
            </View>
          )
        }}
      </Each>
    </View>
  )
}
