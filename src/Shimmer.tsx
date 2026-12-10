import { View, colorScheme, computed, createMotion, effect, reduceMotion, signal, token, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { MOTION } from './motion'
import { withAlpha } from './surface'

export type ShimmerProps = {
  /** 为真时光带循环扫过；变假立刻收起 */
  active: boolean
  /** 同一组里的第几块：起步按序错开，几块连起来是一道斜着走的波 */
  index?: number
  class?: string
  testID?: string
  children?: JSX.Element
}

const tint = (alpha: number) => withAlpha(String(token('brand')), alpha)

/**
 * AI 生成中的等待态（Notion AI 式流光）：一道品牌色光带从左到右扫过内容，不挡点击、不改布局。
 * 光带只动 translateX；减少动态效果时不画。
 */
export function Shimmer(props: ShimmerProps) {
  const width = signal(0)
  const sweep = createMotion({ initial: { translateX: -10000 } })
  const band = () => Math.max(96, width() * 0.45)
  // 按值去重：active 往往由列表派生（某项还没好），列表里别的项变动不能让光带从头再扫
  const shown = computed(() => props.active && !reduceMotion() && width() > 0)
  // 光带常驻、平时停在屏外：生成开始时才挂视图的话，play 先于视图落地，动画落不到视图上
  effect(() => {
    if (!shown()) {
      untracked(() => {
        sweep.stop()
        sweep.translateX.set(-10000)
      })
      return
    }
    const from = -band()
    const to = width()
    const index = props.index ?? 0
    untracked(() => sweep.play(MOTION.shimmer(from, to, index)))
  })
  const gradient = () => {
    const peak = tint(colorScheme() === 'dark' ? 0.32 : 0.28)
    return `linear-gradient(90deg, ${tint(0)} 0%, ${peak} 50%, ${tint(0)} 100%)`
  }
  return (
    <View testID={props.testID} class={`relative ${props.class ?? ''}`} onLayout={(e) => width.set(e.bounds.size.width)}>
      {props.children}
      <View class="absolute inset-0 overflow-hidden rounded-md" style={{ pointerEvents: 'none' }}>
        <View
          testID={props.testID && shown() ? `${props.testID}-sweep` : undefined}
          class="absolute top-0 bottom-0 left-0"
          style={[{ width: band(), backgroundImage: gradient() }, sweep.style]}
        />
      </View>
    </View>
  )
}
