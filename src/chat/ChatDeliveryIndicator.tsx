import { TOUCH } from '../textSize'
import { View } from 'nsh'
import { Icon } from '../Icon'
import { textTooltip } from '../HelpTip'
import { FOCUS_RING, PRESS, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'

export type ChatDeliveryStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed'

export type ChatDeliveryIndicatorProps = {
  status: ChatDeliveryStatus
  /** 状态说明（读屏名与悬停提示）：「发送中」「已发送」「已读」；失败时是失败原因 */
  label: string
  /** 失败时点了重发；不给或 retryDisabled 时不可点，但红色标识仍是实色（不跟着淡到 40%） */
  onRetry?: () => void
  retryDisabled?: boolean
  /** 失败钮的读屏名，如「重试」 */
  retryLabel?: string
  /** sm 用在气泡右下角、跟在时间后面（图标 14）；默认 md（图标 16） */
  size?: 'sm' | 'md'
  testID?: string
}

/**
 * 我方消息的送达状态（coss ChatDeliveryIndicator）：发送中转圈、已发送单勾、已送达双勾（灰）、已读双勾（成功色）、失败红色感叹号。
 * 状态怎么来（含按客户新消息推定已读）由应用决定
 */
export function ChatDeliveryIndicator(props: ChatDeliveryIndicatorProps) {
  const glyph = () => (props.size === 'sm' ? 14 : 16)
  // sm 在气泡里不能撑高一行：触控端也只画 20 见方，热区靠 hitSlop 补到 44
  const box = () => (props.size === 'sm' ? (TOUCH ? 'w-5 h-5' : 'w-4 h-4') : TOUCH ? 'w-11 h-11' : 'w-5 h-5')
  const icon = () => (props.status === 'sending' ? 'loader' : props.status === 'sent' ? 'check' : 'check-check')
  return (
    <If
      when={props.status === 'failed'}
      else={
        <View testID={props.testID} accessible accessibilityLabel={props.label} tooltip={textTooltip(props.status === 'sending' ? undefined : props.label)} class="self-center">
          <Icon name={icon()} size={glyph()} color={props.status === 'read' ? 'presence-online' : 'muted-foreground'} />
        </View>
      }
    >
      <View
        role="button"
        testID={props.testID}
        accessibilityLabel={props.retryLabel ?? props.label}
        tooltip={textTooltip(props.label)}
        disabled={props.retryDisabled === true || !props.onRetry}
        onPress={() => props.onRetry?.()}
        hitSlop={props.size === 'sm' && TOUCH ? 12 : 2}
        class={`self-center shrink-0 ${box()} items-center justify-center rounded-full hover:bg-hover-tint active:bg-selected-tint ${TRANSITION.state} ${PRESS} ${FOCUS_RING} ${POINTER}`}
      >
        <Icon name="warning" size={glyph()} color="destructive" />
      </View>
    </If>
  )
}
