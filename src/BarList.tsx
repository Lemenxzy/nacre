import { Text, View, createMotion, effect, reduceMotion, signal, untracked } from 'nsh'
import type { Accessor } from 'nsh'
import { textTooltip } from './HelpTip'
import { DURATION, EASE, TRANSITION } from './motionTokens'
import { TEXT_SIZE } from './textSize'

const BAR_FILL = {
  brand: 'bg-brand',
  /** 主题色淡一档：同一方向上次一级的那档（「满意」之于「超级满意」） */
  soft: 'bg-brand/40',
  neutral: 'bg-chart-neutral',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
} as const

export type BarTone = keyof typeof BAR_FILL

export type BarListItem = {
  /** 稳定的键：换数据时同一行的条从原长度过渡到新长度 */
  key: string
  label: string
  /** 占整体的比例，0–1；超界裁到底轨内 */
  ratio: number
  /** 写在条末端的数值（「61.5%」） */
  value: string
  /** 行尾一列（人数、变化），右对齐 */
  trailing?: string
  /** 条的颜色：brand 只给要强调的那一档，同方向次一级用 soft，其余 neutral；不好的档用 warning / destructive */
  tone?: BarTone
  testID?: string
}

export type BarListProps = {
  items: readonly BarListItem[]
  /** 名称列的宽（pt），默认 96；名称放不下截断，悬停看全名 */
  labelWidth?: number
  /** 指向的行变了（移出为 null） */
  onActiveChange?: (index: number | null) => void
  class?: string
  testID?: string
}

/** 底轨右端给数值留的宽：条最长只到这里，100% 时数值仍落在底轨里、条的外面（「100%」caption 约 32 + 间距 6）。底轨本身铺满，和行尾的数贴着，不留空洞 */
const VALUE_GUTTER = 44
const GROW = { duration: DURATION.layoutBudget, easing: [...EASE.soft] as [number, number, number, number] }

function Row(props: {
  item: Accessor<BarListItem>
  index: Accessor<number>
  labelWidth: Accessor<number>
  trackWidth: Accessor<number>
  onTrackLayout: (width: number) => void
  dimmed: Accessor<boolean>
  onEnter: () => void
}) {
  // 条是满宽的块往左平移、数值跟着条的末端走：只动变换，原生插值、不触发布局（同 ColumnChart）
  const bar = createMotion({ initial: { translateX: -10000 } })
  const value = createMotion({ initial: { opacity: 0 } })
  let placed = false
  effect(() => {
    const full = props.trackWidth()
    const width = full - VALUE_GUTTER
    const ratio = Number.isFinite(props.item().ratio) ? Math.min(1, Math.max(0, props.item().ratio)) : 0
    if (width <= 0) return
    // 有量就至少露出 4pt，免得 1 个和 0 个看起来一样
    const shown = ratio > 0 ? Math.max(ratio * width, 4) : 0
    untracked(() => {
      const animate = placed && !reduceMotion()
      if (animate) {
        void bar.translateX.timing(shown - full, GROW)
        void value.translateX.timing(shown + 6, GROW)
      } else {
        bar.translateX.set(shown - full)
        value.translateX.set(shown + 6)
        value.opacity.set(1)
      }
      placed = true
    })
  })
  const accessibility = () => [props.item().label, props.item().value, props.item().trailing].filter(Boolean).join(' ')
  return (
    <View
      testID={props.item().testID}
      accessible
      role="text"
      accessibilityLabel={accessibility()}
      class={`flex-row items-center gap-3 ${TRANSITION.fade}`}
      classList={{ 'opacity-45': props.dimmed(), 'opacity-100': !props.dimmed() }}
      onMouseEnter={props.onEnter}
    >
      <Text class={`shrink-0 truncate ${TEXT_SIZE.small} text-text-secondary`} style={{ width: props.labelWidth() }} tooltip={textTooltip(props.item().label)}>
        {props.item().label}
      </Text>
      <View class="flex-1 min-w-0 h-7 relative">
        <View
          class="absolute inset-0 rounded-md overflow-hidden bg-chart-track"
          onLayout={(e) => props.index() === 0 && props.onTrackLayout(e.bounds.size.width)}
        >
          <View class={`absolute inset-0 rounded-md ${BAR_FILL[props.item().tone ?? 'neutral']}`} style={bar.style} />
        </View>
        <View class="absolute inset-y-0 left-0 justify-center" style={{ ...value.style, pointerEvents: 'none' }}>
          <Text class={`${TEXT_SIZE.small} font-semibold tabular-nums text-foreground`}>{props.item().value}</Text>
        </View>
      </View>
      <If when={props.item().trailing !== undefined}>
        <Text class={`shrink-0 min-w-6 text-right ${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>{props.item().trailing ?? ''}</Text>
      </If>
    </View>
  )
}

/**
 * 横条列表（Panelo dashboard-pages-16 的 Delivery）：每行名称、淡色底轨上的条、条末端的数值、行尾一列。
 * 只读：每行是一个读屏元素（「满意 30.8% 4」），不进键盘焦点。指向某一行时其余行变淡。
 * 数值总写在条外（前景色）：条里写字在各皮肤的品牌色上对比度保证不了。换数据时条原生过渡，减少动态效果时直接落位
 */
export function BarList(props: BarListProps) {
  const active = signal<number | null>(null)
  const trackWidth = signal(0)
  const setActive = (index: number | null) => {
    if (untracked(active) === index) return
    active.set(index)
    props.onActiveChange?.(index)
  }
  return (
    <View testID={props.testID} class={`gap-3 ${props.class ?? ''}`} onMouseLeave={() => setActive(null)}>
      <Each of={props.items} key={(item) => item.key}>
        {(item, index) => (
          <Row
            item={item}
            index={index}
            labelWidth={() => props.labelWidth ?? 96}
            trackWidth={trackWidth}
            onTrackLayout={(width) => trackWidth.set(width)}
            dimmed={() => active() !== null && active() !== index()}
            onEnter={() => setActive(index())}
          />
        )}
      </Each>
    </View>
  )
}
