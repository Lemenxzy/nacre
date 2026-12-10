import { Text, View, token } from 'nsh'
import type { JSX } from 'nsh'
import { Icon } from '../Icon'
import type { ColorToken } from '../Icon'
import { IconButton } from '../IconButton'
import { textTooltip } from '../HelpTip'
import { FOCUS_RING, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'
import { TOUCH, TEXT_SIZE } from '../textSize'
import { uiText } from '../../text'
import { chatAccent, chatTint } from './ChatBubble'
import type { ChatSide } from './ChatMessage'

/** 引用块左侧竖条的宽 */
const BAR_W = 3

export type ChatReplyReferenceProps = {
  /**
   * message：气泡里的原消息摘要，激活时调用 onPress；
   * composer：输入区上方「回复 某人：…」条，带取消
   */
  variant?: 'message' | 'composer'
  /** 原消息作者 */
  author?: string
  /** 引用块所在气泡的一侧（message 变体）：淡底按这只气泡的底色混出来 */
  side?: ChatSide
  /**
   * 被引用人的人名色（message 变体）：竖条、名字与淡底都用它，同这个人在气泡第一行的名字色（Telegram 一人一色）。
   * 不给时按 side 取 bubble-other-accent / bubble-self-accent
   */
  color?: ColorToken
  /** 原消息摘要（文字、文件名）；图片等用 leading 放缩略图，可不给 */
  preview?: string
  /** 摘要前的缩略图或类型图标（message 变体） */
  leading?: JSX.Element
  /** composer 变体作者前的动词，如「回复」 */
  prefix?: string
  /** message 变体的原消息不可查看时禁用点击，桌面用 disabledHint 提示原因 */
  disabled?: boolean
  disabledHint?: string
  onPress?: () => void
  /** composer 变体的取消 */
  onDismiss?: () => void
  dismissLabel?: string
  accessibilityLabel?: string
  /** 根节点；可点区 `${testID}-open`、取消钮 `${testID}-dismiss`、摘要 `${testID}-text` */
  testID?: string
  class?: string
}

/** 气泡引用与输入区引用条；查看上下文、定位原消息和取消引用由应用处理。 */
export function ChatReplyReference(props: ChatReplyReferenceProps) {
  const sub = (name: string) => (props.testID ? `${props.testID}-${name}` : undefined)
  const color = () => props.color ?? chatAccent(props.side ?? 'incoming')
  return (
    <If
      when={props.variant === 'composer'}
      else={
        <View
          // 没有跳转回调时是只读内容：不报按钮、不进 Tab 序列、不挂悬停（否则是一个按了没反应的停靠点，2026-11-26 codex 评审）
          role={props.onPress ? 'button' : undefined}
          testID={props.testID}
          accessibilityLabel={props.accessibilityLabel}
          disabled={props.disabled}
          tooltip={textTooltip(props.disabled ? props.disabledHint : undefined)}
          onPress={props.onPress ? () => props.onPress?.() : undefined}
          // Telegram 的引用块：只一层小圆角（rounded-xs 4），左缘就是人名色竖条（贴左边、不内缩、不做胶囊，随块的圆角裁齐），
          // 底是人名色在气泡底上的 10%（混成实色），撑满气泡的内容宽；按下淡一点
          class={`self-stretch max-w-full flex-row items-center gap-2 overflow-hidden rounded-xs pr-2 ${TOUCH && props.onPress ? 'min-h-11' : ''} ${props.onPress ? `active:opacity-70 ${FOCUS_RING} ${POINTER}` : ''} ${TRANSITION.fade} ${props.class ?? ''}`}
          style={{ backgroundColor: chatTint(props.side ?? 'incoming', color()) }}
        >
          <View class="self-stretch" style={{ width: BAR_W, backgroundColor: token(color()) as string }} />
          {props.leading}
          <View class="flex-1 min-w-0 py-1">
            <If when={props.author}>{(name) => <Text testID={sub('author')} class={`${TEXT_SIZE.small} font-semibold truncate`} style={{ color: token(color()) as string }}>{name()}</Text>}</If>
            <If when={props.preview}>
              {(text) => (
                <Text testID={sub('text')} class={`${TEXT_SIZE.small} text-foreground truncate`}>
                  {text()}
                </Text>
              )}
            </If>
          </View>
        </View>
      }
    >
      <View testID={props.testID} class={`flex-row items-center gap-2 ${TOUCH ? 'min-h-11' : 'h-7'} pl-2.5 pr-1 rounded-lg bg-secondary ${props.class ?? ''}`}>
        <Icon name="reply" size={13} color="muted-foreground" />
        <View
          role={props.onPress ? 'button' : undefined}
          testID={sub('open')}
          accessibilityLabel={props.accessibilityLabel ?? [props.prefix, props.author].filter(Boolean).join(' ')}
          onPress={props.onPress ? () => props.onPress?.() : undefined}
          class={`flex-1 min-w-0 ${TOUCH ? 'min-h-11 justify-center' : 'flex-row items-center gap-1'} rounded-sm ${TRANSITION.fade} ${props.onPress ? `active:opacity-70 ${FOCUS_RING} ${POINTER}` : ''}`}
        >
          <Text class={`${TEXT_SIZE.small} text-muted-foreground ${TOUCH ? 'truncate' : 'shrink-0'}`}>{`${[props.prefix, props.author].filter(Boolean).join(' ')}:`}</Text>
          <Text testID={sub('text')} class={`${TEXT_SIZE.small} text-text-secondary ${TOUCH ? '' : 'flex-1'} truncate`}>
            {props.preview ?? ''}
          </Text>
        </View>
        <If when={props.onDismiss}>
          <IconButton icon="close" label={props.dismissLabel ?? uiText('ui.chat.cancel_reply')} testID={sub('dismiss')} onPress={() => props.onDismiss?.()} />
        </If>
      </View>
    </If>
  )
}
