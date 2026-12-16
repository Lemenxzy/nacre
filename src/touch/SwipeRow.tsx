import { Text, View, cleanup, createAnimatedValue, effect, signal, untracked } from 'nsh'
import type { JSX, Signal } from 'nsh'
import { springTo } from '../motion'
import { TEXT_SIZE } from '../textSize'

export type SwipeRowTone = 'neutral' | 'brand' | 'destructive'

/** 自己画的按钮拿到的东西：库排好的类（尺寸、底色）、文字节点、测试 id、读屏名，和收起行的函数 */
export type SwipeRowButton = {
  class: string
  content: JSX.Element
  testID: string
  accessibilityLabel: string
  close: () => void
}

export type SwipeRowAction = {
  /** 读屏自定义动作的名字，也是按钮 testID 的后缀 */
  key: string
  label: string
  /** 底色：neutral 灰、brand 品牌色、destructive 红；默认 neutral */
  tone?: SwipeRowTone
  /** 点按和读屏自定义动作的回调；点按时先收起行再调用 */
  onPress: () => void
  /** 自己画按钮（点按弹菜单这类）：返回的视图替换默认按钮，选完要收起行就调 `close` */
  button?: (button: SwipeRowButton) => JSX.Element
}

export type SwipeRowProps = {
  /** 行的标识；同一时刻只有一行展开，列表复用格子时换了 key 的行直接归位 */
  rowKey: string
  actions: SwipeRowAction[]
  /** 展开时行身左移的距离（行首到文字起点再留出边距）：按钮从右缘盖上来，行身只让出这一截，其余内容仍可见 */
  shift: number
  testID?: string
  children: JSX.Element
}

const openRow: Signal<string | null> = signal<string | null>(null)

/** 收起展开的行；返回是否真有行被收起（行的点按据此只收起、不进详情） */
export function closeSwipeRows(): boolean {
  if (untracked(openRow) === null) return false
  openRow.set(null)
  return true
}

const TONE_CLASS: Record<SwipeRowTone, { bg: string; fg: string }> = {
  neutral: { bg: 'bg-muted-foreground', fg: 'text-background' },
  brand: { bg: 'bg-brand', fg: 'text-brand-foreground' },
  destructive: { bg: 'bg-destructive', fg: 'text-destructive-foreground' },
}

// 松手时按位置加 0.2s 惯性投影判断：越过按钮总宽一半就展开，否则收回
const FLING_PROJECTION = 0.2
const OFFSCREEN = 10_000

/**
 * 左滑露出尾部动作的行。只绑水平拖动，竖向手势照常交给列表滚动；开另一行、滚动列表（调用方接 `closeSwipeRows`）都会收起当前行。
 * 有行展开时点任一行只收起：行的点按先调 `closeSwipeRows()`，返回 true 就不继续。
 */
export function SwipeRow(props: SwipeRowProps) {
  const x = createAnimatedValue(0)
  const width = signal(0)
  const open = () => openRow() === props.rowKey
  let key = untracked(() => props.rowKey)
  effect(() => {
    const next = props.rowKey
    if (next === key) return
    key = next
    x.set(0)
  })
  effect(() => {
    if (!open()) springTo(x, 0, 'glide')
  })
  const rowShift = () => x.interpolate({ inputRange: [-props.shift, 0], outputRange: [-props.shift, 0], extrapolateLeft: 'clamp', extrapolateRight: 'extend' })
  const actionsShift = () => {
    const w = width()
    if (w <= 0) return OFFSCREEN
    return x.interpolate({ inputRange: [-w, 0], outputRange: [0, w], extrapolateLeft: 'clamp', extrapolateRight: 'extend' })
  }
  const close = () => openRow.set(null)
  cleanup(() => {
    if (untracked(openRow) === props.rowKey) openRow.set(null)
  })
  return (
    <View class="relative overflow-hidden">
      <View
        testID={props.testID}
        pan={{ x }}
        onPanStart={() => {
          const current = untracked(openRow)
          if (current !== null && current !== props.rowKey) close()
        }}
        onPanEnd={(e) => {
          const w = untracked(width)
          const projected = (e.value?.x ?? 0) + e.velocity.x * FLING_PROJECTION
          if (w > 0 && projected < -w / 2) {
            openRow.set(props.rowKey)
            springTo(x, -w, 'glide')
          } else {
            closeSwipeRows()
            springTo(x, 0, 'glide')
          }
        }}
        accessibilityActions={props.actions.map((a) => ({ name: a.key, label: a.label }))}
        onAccessibilityAction={(e) => props.actions.find((a) => a.key === e.actionName)?.onPress()}
        style={{ translate: [rowShift(), 0] }}
        class="bg-background"
      >
        {props.children}
      </View>
      <View
        class="absolute top-0 bottom-0 right-0 flex-row"
        // 收起时按钮层平移在屏外，headless 的命中测试不跟原生组件的平移，会把它当成还盖在行上：只在展开时接点按
        classList={{ 'pointer-events-none': !open() }}
        accessibilityElementsHidden={!open()}
        onLayout={(e) => width.set(e.bounds.size.width)}
        style={{ translate: [actionsShift(), 0] }}
      >
        {props.actions.map((action) => {
          const tone = TONE_CLASS[action.tone ?? 'neutral']
          const testID = `${props.testID ?? 'swipe'}-${action.key}`
          const buttonClass = `min-w-18 px-3 items-center justify-center ${tone.bg}`
          const content = <Text class={`${TEXT_SIZE.small} font-medium ${tone.fg}`}>{action.label}</Text>
          if (action.button) return action.button({ class: buttonClass, content, testID, accessibilityLabel: action.label, close })
          return (
            <View
              role="button"
              testID={testID}
              accessibilityLabel={action.label}
              onPress={() => {
                close()
                action.onPress()
              }}
              class={buttonClass}
            >
              {content}
            </View>
          )
        })}
      </View>
    </View>
  )
}
