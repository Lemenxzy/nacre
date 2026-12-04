import { Text, View } from 'nsh'
import type { StyleProp, ViewStyle } from 'nsh'
import { Button } from '../Button'
import { Skeleton } from '../Skeleton'
import { PopLayer, Presence } from '../motion'
import { TEXT_SIZE, TOUCH } from '../textSize'

/**
 * 消息流里的日期分隔（coss ChatDatePill）：文字由应用格式化（「今天」「11-23」）。
 * 桌面是发丝线中间夹淡字（参照邮件线程的日期分隔，和未读线同一形状、不抢色）；手机保持居中小胶囊（IM 惯例）
 */
export function ChatDatePill(props: { label: string; testID?: string; inset?: number }) {
  return (
    <If
      when={!TOUCH}
      else={
        <View testID={props.testID} class="items-center pt-4 pb-1">
          <View class="h-6 px-2.5 rounded-full bg-fill-subtle justify-center">
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{props.label}</Text>
          </View>
        </View>
      }
    >
      <View testID={props.testID} class="flex-row items-center gap-3 pt-5 pb-1" style={{ paddingLeft: props.inset ?? 16, paddingRight: props.inset ?? 16 }}>
        <View class="flex-1 h-px bg-border" />
        <Text class={`${TEXT_SIZE.caption} font-medium text-muted-foreground tabular-nums`}>{props.label}</Text>
        <View class="flex-1 h-px bg-border" />
      </View>
    </If>
  )
}

/** 会话在间隔一段时间或跨天时插入的居中时刻。日期、时区和分隔位置由调用方决定。 */
export function ChatTimeDivider(props: { label: string; testID?: string }) {
  return (
    <View testID={props.testID} class="pt-4 pb-1 items-center">
      <Text class={`${TEXT_SIZE.caption} text-text-tertiary tabular-nums`}>{props.label}</Text>
    </View>
  )
}

/** 转写或消息之间的系统提示，允许多行；外侧的组间距由时间线决定。 */
export function ChatSystemPill(props: { label: string; class?: string; testID?: string }) {
  return (
    <View testID={props.testID} class={`self-center max-w-[85%] rounded-md bg-secondary px-2 py-1 ${props.class ?? ''}`}>
      <Text class={`text-center ${TEXT_SIZE.small} text-muted-foreground`}>{props.label}</Text>
    </View>
  )
}

/** 未读分界（coss ChatUnreadDivider）：线 + 「以下为新消息」，跟主题强调色（brand-text 字、brand-subtle-border 线；不用 info 蓝，换肤跟着变）；分界位置是应用在打开会话时拍的快照，读完不消失 */
export function ChatUnreadDivider(props: { label: string; testID?: string; inset?: number }) {
  return (
    <View testID={props.testID} class="flex-row items-center gap-3 pt-4 pb-1" style={{ paddingLeft: props.inset ?? 16, paddingRight: props.inset ?? 16 }}>
      <View class="flex-1 h-px bg-brand-subtle-border" />
      <Text class={`${TEXT_SIZE.caption} font-medium text-brand-text`}>{props.label}</Text>
      <View class="flex-1 h-px bg-brand-subtle-border" />
    </View>
  )
}

export type ChatJumpToLatestButtonProps = {
  visible: boolean
  /** 读屏名与悬停提示，如「回到底部」 */
  label: string
  /** 胶囊文字，如「3 条新消息」；不给时只有箭头 */
  text?: string
  onPress: () => void
  testID?: string
  /** 胶囊文字的 testID */
  labelTestID?: string
  /** 离消息流底边的距离（默认 12）；输入区浮在消息流上时让出它的高度 */
  bottomOffset?: number
}

/**
 * 回到最新（coss ChatJumpToLatestButton）：叠在消息流底部居中的浮动胶囊，出没只淡入淡出（PopLayer）。
 * 放在消息流的 relative 容器里；是否要先加载最新一页由应用在 onPress 里做
 */
export function ChatJumpToLatestButton(props: ChatJumpToLatestButtonProps) {
  return (
    <Presence when={props.visible}>
      {(_, leave) => (
        <View class="absolute left-0 right-0 items-center" style={{ bottom: props.bottomOffset ?? 12, pointerEvents: 'box-none' }}>
          <PopLayer leave={leave} class="items-center">
            <Button
              testID={props.testID}
              labelTestID={props.labelTestID}
              variant="float"
              size="md"
              round
              icon="arrow-down"
              iconColor="muted-foreground"
              accessibilityLabel={props.label}
              tooltip={props.label}
              onPress={() => props.onPress()}
            >
              {props.text}
            </Button>
          </PopLayer>
        </View>
      )}
    </Presence>
  )
}

export type ChatTimelineSkeletonProps = {
  /** 初次加载显示三条交错消息，加载更早记录时只占一行。 */
  variant?: 'initial' | 'earlier'
  /** 给浮动的标题栏或输入框留出间距。 */
  style?: StyleProp<ViewStyle>
  /** 占位区的测试标识。 */
  testID?: string
}

/** 消息流的加载占位；开始和结束加载的时机由调用方决定。 */
export function ChatTimelineSkeleton(props: ChatTimelineSkeletonProps) {
  const incoming = (sizeClass: string, bubbleID?: string) => (
    <View class="flex-row gap-2">
      <Skeleton class="w-8 h-8 rounded-full" />
      <Skeleton testID={bubbleID} class={`rounded-xl ${sizeClass}`} />
    </View>
  )
  const partID = (part: string) => props.testID ? `${props.testID}-${part}` : undefined
  return (
    <If when={props.variant === 'earlier'} else={
      <View testID={props.testID} class="flex-1 px-(--space-section) py-(--space-panel) gap-6 justify-end" style={props.style}>
        {incoming('w-55 h-10', partID('first'))}
        <View class="flex-row justify-end">
          <Skeleton testID={partID('outgoing')} class="w-70 h-14 rounded-xl" />
        </View>
        {incoming('w-40 h-10', partID('last'))}
      </View>
    }>
      <View testID={props.testID} class="px-(--space-section) py-2" style={props.style}>
        {incoming('w-45 h-8', partID('first'))}
      </View>
    </If>
  )
}
