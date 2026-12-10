import { View, createMotion } from 'nsh'
import type { JSX } from 'nsh'
import { MOTION, REVEAL_DISTANCE } from './motion'

/** 页面区块依次出现的间隔：60ms 一块（卡片级，比列表项的 STAGGER 22 大：块大、数量少，挨得太近读不出先后） */
export const REVEAL_STAGGER = 60
/** 区块出现：上移 8 + 淡入，360ms 软落定；第 n 块晚 n × 60ms，六块以内整页 0.7s 内到位 */
export const REVEAL = { distance: REVEAL_DISTANCE } as const

export type RevealProps = {
  /** 第几块（0 起），决定晚多少出现 */
  index?: number
  /** 布局类，同包着的那一块（flex-1、宽度） */
  class?: string
  classList?: Record<string, boolean>
  style?: Record<string, unknown>
  children: JSX.Element
  testID?: string
}

/**
 * 页面打开时区块依次出现：每块上移 8、淡入，按 index 错开 60ms。只动透明度与变换（原生插值、不触发布局，过 120fps 门槛）。
 * 只在挂载时播一次；中途换数据、重复操作不重播也不排队。减少动态效果时直接显示（motion.play 遵守系统设置）。
 * 只给页面级的几块（看板的卡片），列表行、菜单项用各自组件的入场
 */
export function Reveal(props: RevealProps) {
  const motion = createMotion({ initial: { opacity: 0, translateY: REVEAL.distance } })
  void motion.play({ ...MOTION.reveal, delay: (props.index ?? 0) * REVEAL_STAGGER })
  return (
    <View testID={props.testID} class={props.class} classList={props.classList} style={[props.style ?? {}, motion.style]}>
      {props.children}
    </View>
  )
}
