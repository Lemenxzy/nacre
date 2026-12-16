import { View, createMotion, effect, signal, untracked } from 'nsh'
import type { Accessor, JSX, MotionSpec } from 'nsh'
import { DURATION, EASE, playFrom } from './motion'

/** 下层跟着往左退的比例（iOS / macOS 推入的视差：上层整页滑入，下层只退三成） */
const PARALLAX = 0.3

export type PaneStackProps<T> = {
  /** 推上来的那一层的值；null / undefined 是只剩底层 */
  value: T | null | undefined
  /** 底层（列表）：一直挂着，推上去时只是藏起来，返回不用重建 */
  base: JSX.Element
  /**
   * 上层（详情），按 value 画；返回时退场动画播完才卸载。
   * settled 在推入播完后变 true：重的内容（长正文、Markdown）等它再挂，滑入那一帧只建骨架
   */
  children: (value: Accessor<T>, settled: Accessor<boolean>) => JSX.Element
  /** 上层的底色，默认 bg-popover（浮层里）；放在内容区时给 bg-background */
  surfaceClass?: string
  class?: string
  testID?: string
}

/** 推入 / 返回：两处之间的移动，固定 240ms ease-in-out 停稳（弹簧的长尾要近 1s 才「播完」，重内容等不起） */
const slide = (from: number, to: number): MotionSpec => ({ keyframes: { translateX: [from, to] }, duration: DURATION.base, easing: [...EASE.between] as [number, number, number, number] })

/**
 * 同一块面板里的前进 / 返回（列表 → 详情）：上层从右缘整页滑入、盖住底层，底层同时往左退 30%；返回反过来，上层滑出右缘后卸载。
 * 只动位移（240ms ease-in-out），减少动态效果时直接到位。
 * 底层被盖住时仍保持布局（不 display:none）：返回时重新排几百行的那一帧会超过 120fps 门槛（通知中心实测 8–11ms → 1.5ms）；
 * 推入停稳后隐藏底层，键盘和读屏跳过。上层里重的内容等 settled 再挂。只换一小块内容用 Swap
 */
export function PaneStack<T>(props: PaneStackProps<T>) {
  const width = signal(0)
  const top = signal<T | null>(untracked(() => props.value ?? null))
  const settled = signal(untracked(() => props.value != null))
  const baseMotion = createMotion()
  const topMotion = createMotion()
  let seq = 0
  let open = untracked(top) !== null
  let moving = false
  const move = async (push: boolean) => {
    const id = ++seq
    const w = width() || 380
    // 动画中反向操作，从屏幕上的位置接着走，避免退回起点闪一下。
    const start = push ? w : 0
    const from = moving ? await topMotion.translateX.getValue().catch(() => start) : start
    if (id !== seq) return
    moving = true
    const to = push ? 0 : w
    playFrom(baseMotion, slide((from - w) * PARALLAX, (to - w) * PARALLAX)).catch(() => {})
    await playFrom(topMotion, slide(from, to)).catch(() => {})
    if (id !== seq) return
    moving = false
    if (push) settled.set(true)
    else top.set(null)
  }
  effect(() => {
    const next = props.value ?? null
    untracked(() => {
      if (next !== null) top.set(next)
      // 同层改选只替换内容，保留在途推入的完成回调。
      if (open === (next !== null)) return
      open = next !== null
      if (open) settled.set(false)
      void move(open)
    })
  })
  return (
    <View testID={props.testID} class={`relative overflow-hidden ${props.class ?? ''}`} onLayout={(e) => width.set(e.bounds.size.width)}>
      <View
        class="absolute inset-0"
        style={{
          ...baseMotion.style,
          pointerEvents: top() !== null ? 'none' : 'auto',
          visibility: settled() && props.value != null ? 'hidden' : 'visible',
        }}
        accessibilityElementsHidden={top() !== null}
      >
        {props.base}
      </View>
      <If when={top()}>
        {(value) => (
          <View class={`absolute inset-0 ${props.surfaceClass ?? 'bg-popover'}`} style={topMotion.style}>
            {props.children(value as Accessor<T>, settled)}
          </View>
        )}
      </If>
    </View>
  )
}
