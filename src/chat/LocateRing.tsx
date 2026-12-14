import { View, createMotion } from 'nsh'
import { MOTION } from '../motion'

/**
 * 定位消息时画在目标外的品牌色描边：2pt 线，绝对定位不占位；挂载即播一遍淡入、停、淡出。
 * 默认离目标 2pt；hug 贴着目标画（气泡用）：组内气泡行距只有 2pt，再往外会伸进相邻行、被它的气泡盖住
 */
export function LocateRing(props: { rounded: string; hug?: boolean; testID?: string }) {
  const motion = createMotion({ enter: MOTION.locate })
  return (
    <View
      testID={props.testID}
      class={`absolute border-2 border-brand ${props.hug ? '-inset-0.5' : '-inset-1'} ${props.rounded}`}
      // 气泡圆角 18（rounded-2xl）+ 线宽 2
      style={{ ...motion.style, ...(props.hug ? { borderRadius: 20 } : {}), pointerEvents: 'none' }}
    />
  )
}
