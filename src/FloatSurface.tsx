import { View } from 'nsh'
import type { AccessibilityRole, JSX } from 'nsh'
import { FLOAT_CLASS, floatShadow, floatStyle } from './surface'

export type FloatSurfaceProps = {
  /** 只要浮层的投影：面、描边、圆角由内容自己画（实色提醒气泡、嵌进来的网页画布） */
  bare?: boolean
  /** 不透明底：大块内容浮在密集内容上时用，玻璃会把底下的字透成重影 */
  solid?: boolean
  role?: AccessibilityRole
  accessibilityLabel?: string
  class?: string
  /** 叠在面的样式之后：动效、指针命中、`boxShadow: 'none'` 临时收起投影 */
  style?: Record<string, unknown>
  testID?: string
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  onFocusIn?: () => void
  onFocusOut?: () => void
  children?: JSX.Element
}

/**
 * 浮层的面：玻璃底、0.5pt 描边、圆角 14 与远投影，位置由调用方排（贴在输入区上方的建议面板、窗口角上的通知卡）。
 * 有触发器的用 Popover，停靠或跟随选区的用 FloatingLayer；这里只给不走这两者的浮起内容一个统一的面。
 */
export function FloatSurface(props: FloatSurfaceProps) {
  return (
    <View
      testID={props.testID}
      role={props.role}
      accessibilityLabel={props.accessibilityLabel}
      onMouseEnter={props.onMouseEnter ? () => props.onMouseEnter?.() : undefined}
      onMouseLeave={props.onMouseLeave ? () => props.onMouseLeave?.() : undefined}
      onFocusIn={props.onFocusIn ? () => props.onFocusIn?.() : undefined}
      onFocusOut={props.onFocusOut ? () => props.onFocusOut?.() : undefined}
      class={`${props.bare ? '' : FLOAT_CLASS} ${props.class ?? ''}`}
      style={{ ...(props.bare ? { boxShadow: floatShadow() } : floatStyle(props.solid === true)), ...props.style }}
    >
      {props.children}
    </View>
  )
}
