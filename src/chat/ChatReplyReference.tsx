import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { textTooltip } from '../HelpTip'
import { FOCUS_RING, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'
import { TOUCH, TEXT_SIZE } from '../textSize'
import { uiText } from '../../text'

export type ChatReplyReferenceProps = {
  /**
   * message：气泡里的原消息摘要，激活时调用 onPress；
   * composer：输入区上方「回复 某人：…」条，带取消
   */
  variant?: 'message' | 'composer'
  /** 原消息作者 */
  author?: string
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
          class={`max-w-full mt-1.5 ${TOUCH ? 'justify-center items-start gap-0.5 rounded-lg bg-secondary px-2.5 py-2' : 'flex-row items-center gap-1.5 rounded-md bg-hover-tint px-1.5 py-1.5'} ${TOUCH && props.onPress ? 'min-h-11' : ''} ${props.onPress ? `hover:bg-selected-tint active:bg-selected-tint ${FOCUS_RING} ${POINTER}` : ''} ${TRANSITION.color} ${props.class ?? ''}`}
        >
          <If when={props.author}>{(name) => <Text class={TOUCH ? `${TEXT_SIZE.caption} font-medium text-text-secondary truncate` : `${TEXT_SIZE.small} text-foreground`}>{TOUCH ? name() : `${name()}: `}</Text>}</If>
          {props.leading}
          <If when={props.preview}>
            {(text) => (
              // 摘要用二级字色：引用块的底叠在气泡上、悬停再深一档，muted 在其上只有 3.6–4.3:1（WCAG 1.4.3，2026-11-26 组件交互评审）
              <Text testID={sub('text')} class={`${TEXT_SIZE.small} text-text-secondary shrink line-clamp-2`}>
                {text()}
              </Text>
            )}
          </If>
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
