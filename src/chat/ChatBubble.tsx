import { View } from 'nsh'
import type { JSX } from 'nsh'
import { textTooltip } from '../HelpTip'
import { FOCUS_RING, POINTER } from '../motion'
import type { ChatSide } from './ChatMessage'
import { TOUCH } from '../textSize'

export type ChatBubbleProps = {
  side: ChatSide
  /** 一组的第一条：发送方那一侧的上角收小（气泡尖角） */
  first?: boolean
  /** filled 用在消息流；compact 缩小纵向内边距并保留 1pt 描边；media 用在单张图片 */
  variant?: 'filled' | 'compact' | 'media'
  /** 当前句。传入后切换时保留相同的描边宽度 */
  current?: boolean
  /** 提供时可用鼠标、Return 或 Space 激活 */
  onPress?: () => void
  accessibilityLabel?: string
  tooltip?: string
  /**
   * 描边颜色类（如质检命中 `border-destructive`）：给了就替换默认描边；
   * 默认我方 filled 是 `border-brand-subtle-border`，对方与 media 无描边
   */
  borderClass?: string
  testID?: string
  children: JSX.Element
}

/** 我方气泡文字跟随桌面的气泡底或手机的品牌实底；当前句使用普通前景。 */
export function chatTextClass(side: ChatSide, current = false): string {
  if (side !== 'outgoing' || current) return 'text-foreground'
  return TOUCH ? 'text-primary-solid-foreground' : 'text-bubble-self-foreground'
}

/** 消息气泡的表面：底色、圆角、尖角、描边；里面放什么由应用决定 */
export function ChatBubble(props: ChatBubbleProps) {
  const outgoing = () => props.side === 'outgoing'
  const tail = () => (props.first ? (outgoing() ? 'rounded-tr-sm' : 'rounded-tl-sm') : '')
  // 触控端（IM 惯例）：我方气泡品牌色实底、不描边，圆角更大
  const border = () => {
    // 选中（可选的气泡）：1pt control-border 勾出整个气泡，底色比悬停深一档；原先选中与悬停底几乎同色、还去掉了描边（2026-11-27 组件交互复评）
    if (props.current) return 'border border-control-border'
    if (props.borderClass) return `border ${props.borderClass}`
    if (!TOUCH && outgoing() && props.variant !== 'media') return 'border border-brand-subtle-border'
    if (props.variant === 'compact') return 'border border-border'
    return props.current !== undefined ? 'border border-transparent' : ''
  }
  const surface = () => {
    if (props.variant === 'media') return props.current ? 'overflow-hidden bg-secondary-pressed' : 'overflow-hidden'
    const fill = props.current ? 'bg-secondary-pressed' : outgoing() ? (TOUCH ? 'bg-primary-solid' : 'bg-bubble-self') : 'bg-bubble-other'
    return `${TOUCH ? 'px-3.5' : 'px-3'} ${props.variant === 'compact' ? 'py-1.5' : TOUCH ? 'py-2.5' : 'py-2'} ${fill}`
  }
  return (
    <View testID={props.testID} role={props.onPress ? 'button' : undefined}
      focusable={props.onPress ? true : undefined} accessibilityLabel={props.accessibilityLabel}
      accessibilityState={props.current === undefined ? undefined : { selected: props.current }}
      tooltip={textTooltip(props.tooltip)} onPress={props.onPress}
      class={`min-w-0 max-w-full ${TOUCH ? 'rounded-2xl' : 'rounded-xl'} ${surface()} ${border()} ${tail()} ${props.onPress ? `${FOCUS_RING} ${POINTER}` : ''}`}>
      {props.children}
    </View>
  )
}
