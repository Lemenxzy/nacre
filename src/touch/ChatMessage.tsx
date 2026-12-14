import { View, createMotion, untracked } from 'nsh'
import { FOCUS_RING_INSET, MOTION } from '../motion'
import { LocateRing } from '../chat/LocateRing'
import { AVATAR_GAP } from '../chat/bubbleMetrics'
import type { ChatMessageProps } from '../chat/ChatMessage'

/**
 * 触控端的消息行（与桌面同一套左右气泡）：对方在左、头像贴组内最后一条气泡的底边；我方在右、不画头像（屏幕窄，Telegram 手机同样只给对方画）。
 * 名字写在组首气泡的第一行，时间与送达状态在气泡右下角（ChatBubble），消息流只按日期插胶囊；没有悬停工具条（操作走长按菜单）
 */
export function TouchChatMessage(props: ChatMessageProps) {
  const outgoing = () => props.side === 'outgoing'
  const spaced = () => props.first === true && props.afterSeparator !== true
  const avatarSize = () => props.avatarSize ?? 32
  const motion = untracked(() => props.animate) ? createMotion({ enter: MOTION.rise }) : undefined
  const reserve = () => (!outgoing() && avatarSize() > 0 ? avatarSize() + AVATAR_GAP : 0)
  return (
    <View
      testID={props.testID}
      ref={(node) => props.viewRef?.(node)}
      style={{ ...(motion ? motion.style : {}), paddingLeft: 12 + reserve(), paddingRight: 12, transformOrigin: outgoing() ? ['100%', '100%'] : ['0%', '100%'] }}
      onContextMenu={props.onContextMenu}
      onLongPress={props.onLongPress}
      focusable={props.focusable}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ busy: !!props.pending }}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
      class={`flex-row ${FOCUS_RING_INSET}`}
      classList={{
        'justify-end': outgoing(),
        'pt-3': spaced(),
        'pt-1.5': props.first === true && props.afterSeparator === true,
        'pt-0.5': props.first !== true,
        'bg-selected-tint': props.highlighted === 'current',
        'bg-hover-tint': props.highlighted === 'hit',
      }}
    >
      <View style={{ maxWidth: '80%' }} classList={{ 'items-end': outgoing(), 'items-start': !outgoing() }}>
        <View class="relative max-w-full flex-row items-end gap-2">
          {props.leading}
          <View class="relative shrink min-w-0">
            {props.children}
            <If when={props.highlighted === 'flash'}>
              <LocateRing testID={props.testID ? `${props.testID}-locate` : undefined} rounded="rounded-3xl" hug />
            </If>
          </View>
          <If when={props.last === true && reserve() > 0 ? props.avatar : undefined}>
            <View class="absolute" style={{ bottom: 0, right: '100%', paddingRight: AVATAR_GAP }}>
              {props.avatar}
            </View>
          </If>
        </View>
        {props.below}
        {props.footer}
      </View>
    </View>
  )
}
