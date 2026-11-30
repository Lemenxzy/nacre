import { Text, View, createMotion, untracked } from 'nsh'
import type { ContextMenuEvent, JSX, ViewRef } from 'nsh'
import { FOCUS_RING_INSET, MOTION } from '../motion'
import { TOUCH, TEXT_SIZE } from '../textSize'

/** 消息在哪一侧：对方（客户）在左、我方（坐席、AI、系统）在右 */
export type ChatSide = 'incoming' | 'outgoing'

export type ChatMessageProps = {
  side: ChatSide
  /** 一组的第一条：显示头像与作者，上方留组间距；组内后续消息只留小间距 */
  first?: boolean
  /** 紧跟在日期胶囊、未读线这类分隔之后：不再叠组间距 */
  afterSeparator?: boolean
  /** 对方的头像（只在 first 时给）；对方消息总留一列头像宽，组内消息左缘对齐 */
  avatar?: JSX.Element
  /** 头像列宽，默认 32 */
  avatarSize?: number
  /** 气泡上方的作者名（只在 first 时给） */
  author?: string
  authorTestID?: string
  /** 气泡旁的小件（送达状态 ChatDeliveryIndicator）：我方在气泡左侧 */
  leading?: JSX.Element
  /** 气泡（ChatBubble）或撤回占位这类替代内容 */
  children: JSX.Element
  /** 气泡下方、页脚上方（译文、发送失败说明） */
  below?: JSX.Element
  /** 最下一行（时间、操作） */
  footer?: JSX.Element
  /** 发送中，在辅助功能树标为忙碌，送达状态由 leading 呈现 */
  pending?: boolean
  /** 定位闪烁（flash）或搜索命中（hit）的整行底色 */
  highlighted?: 'flash' | 'hit' | null
  /** 新到的消息播一次入场（MOTION.rise）；历史、补页、格子复用都传 false。只在挂载时读一次 */
  animate?: boolean
  /** 左右内边距，默认 16（与输入区对齐时由应用给） */
  inset?: number
  testID?: string
  /** 整行可聚焦时的读屏名（如「林嘉怡 的消息」） */
  accessibilityLabel?: string
  focusable?: boolean
  viewRef?: (node: ViewRef) => void
  onHoverChange?: (hovered: boolean) => void
  onContextMenu?: (e: ContextMenuEvent) => void
  /** 触控端长按（消息菜单的操作表）；桌面不给 */
  onLongPress?: () => void
  onFocus?: () => void
  onBlur?: () => void
}

/**
 * 消息流里的一行（coss ChatMessage 的展示部分）：左右排布、头像列、作者、气泡旁小件、气泡下内容、页脚。
 * 只管排版与状态外观；谁在哪一侧、是否成组、能不能撤回 / 重发由应用决定。
 */
export function ChatMessage(props: ChatMessageProps) {
  const outgoing = () => props.side === 'outgoing'
  // 触控端：两侧边距收到 12、组间距收小（手机屏宽有限，IM 惯例），inset 只管桌面与输入区对齐
  const inset = () => (TOUCH ? 12 : (props.inset ?? 16))
  const first = () => props.first === true && props.afterSeparator !== true
  const avatarSize = () => props.avatarSize ?? 32
  const motion = createMotion(untracked(() => props.animate) ? { enter: MOTION.rise } : {})
  return (
    <View
      testID={props.testID}
      ref={(node) => props.viewRef?.(node)}
      style={{ ...motion.style, paddingLeft: inset(), paddingRight: inset(), transformOrigin: outgoing() ? ['100%', '100%'] : ['0%', '100%'] }}
      onMouseEnter={() => props.onHoverChange?.(true)}
      onMouseLeave={() => props.onHoverChange?.(false)}
      onContextMenu={props.onContextMenu}
      onLongPress={props.onLongPress}
      focusable={props.focusable}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ busy: !!props.pending }}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
      class={`flex-row items-start gap-2 ${FOCUS_RING_INSET}`}
      classList={{
        'justify-end': outgoing(),
        'pt-6': !TOUCH && first(),
        'pt-2': !TOUCH && !first(),
        'pt-3': TOUCH && first(),
        'pt-1': TOUCH && !first(),
        'bg-selected-tint': props.highlighted === 'flash',
        'bg-hover-tint': props.highlighted === 'hit',
      }}
    >
      <If when={!outgoing()}>
        <View style={{ width: avatarSize() }}>{props.avatar}</View>
      </If>
      <View style={{ maxWidth: '80%' }} classList={{ 'items-end': outgoing(), 'items-start': !outgoing() }}>
        <If when={props.author}>
          {(name) => (
            <Text testID={props.authorTestID} class={`${TEXT_SIZE.small} font-medium text-muted-foreground mb-1 px-1 truncate`}>
              {name()}
            </Text>
          )}
        </If>
        <View class="max-w-full flex-row items-center gap-2">
          {props.leading}
          <View class="shrink min-w-0">{props.children}</View>
        </View>
        {props.below}
        {props.footer}
      </View>
    </View>
  )
}
