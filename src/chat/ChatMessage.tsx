import { Text, View, createMotion, signal, untracked } from 'nsh'
import type { ContextMenuEvent, JSX, ViewRef } from 'nsh'
import { FOCUS_RING_INSET, MOTION } from '../motion'
import { textTooltip } from '../HelpTip'
import { FLOAT_CLASS, floatStyle } from '../surface'
import { TOUCH, TEXT_SIZE } from '../textSize'

/** 头部一行（名字 · 时间）的高度；对方头像的中线对着这一行 */
const HEADER_HEIGHT = 20
/** 悬停工具条和气泡的间距；气泡最宽时也给工具条（时刻 + 四个操作）留出的宽度，工具条从不压住任何消息 */
const BAR_GAP = 8
const BAR_ROOM = 168
/** 工具条垂直居中对着的高度：单行气泡的高（多行时对着第一行附近） */
const BAR_LINE = 36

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
  /** 气泡上方的作者名（只在 first 时给）；手机只显示我方的 */
  author?: string
  authorTestID?: string
  /**
   * 发送时间（应用格式化，桌面给「18:06」）。一组的第一条写在头部「名字 · 时间」；组内其余消息不重复，
   * 悬停（或键盘聚焦）时写在工具条开头。手机不显示：时间由消息流的时间分隔承担
   */
  meta?: string
  /** 时间的悬停提示（完整时间，含秒） */
  metaTooltip?: string
  metaTestID?: string
  /**
   * 悬停工具条里的操作（xs IconButton）：浮在气泡外侧（对方在右、我方在左），对着气泡第一行，不压住任何消息；
   * 气泡的最大宽度让出工具条的位置，工具条出现时不挪动任何东西
   */
  actions?: JSX.Element
  /** 工具条是否显示（悬停、键盘聚焦、翻译进行中），由应用决定 */
  actionsVisible?: boolean
  actionsTestID?: string
  /** 气泡旁的小件（送达状态 ChatDeliveryIndicator）：我方在气泡左侧 */
  leading?: JSX.Element
  /** 气泡（ChatBubble）或撤回占位这类替代内容 */
  children: JSX.Element
  /** 气泡下方、页脚上方（译文、发送失败说明） */
  below?: JSX.Element
  /** 最下一行（质检标签这类挂在消息上的标记） */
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
  const header = () => props.first === true && (TOUCH ? outgoing() && !!props.author : !!(props.author || props.meta))
  // 对方头像的中线对着头部一行（参照邮件线程的「头像 名字 · 时间」）；手机保持头像顶对齐
  const avatarLift = () => (!TOUCH && header() ? (HEADER_HEIGHT - avatarSize()) / 2 : 0)
  // 工具条：组内消息把时间写在开头；没有操作、也没有要补的时间就不出
  const barMeta = () => (props.first === true ? undefined : props.meta)
  const showBar = () => !TOUCH && props.actionsVisible === true && !!(props.actions || barMeta())
  const rowWidth = signal(0)
  const bubbleWidth = signal(0)
  const bubbleHeight = signal(0)
  const barHeight = signal(0)
  // 桌面：内容列最宽 80%，并在外侧给工具条留出 BAR_ROOM；行宽还没量到时先按 80%
  const columnMax = () => {
    if (TOUCH || rowWidth() === 0) return '80%'
    const content = rowWidth() - inset() * 2
    const avatar = outgoing() ? 0 : avatarSize() + 8
    return Math.max(0, Math.min(content * 0.8, content - avatar - BAR_ROOM))
  }
  const barStyle = () => {
    const top = Math.max(0, (Math.min(bubbleHeight(), BAR_LINE) - barHeight()) / 2)
    return { ...floatStyle(), top, [outgoing() ? 'right' : 'left']: bubbleWidth() + BAR_GAP }
  }
  return (
    <View
      testID={props.testID}
      ref={(node) => props.viewRef?.(node)}
      style={{ ...motion.style, paddingLeft: inset(), paddingRight: inset(), transformOrigin: outgoing() ? ['100%', '100%'] : ['0%', '100%'] }}
      onLayout={(e) => rowWidth.set(e.bounds.size.width)}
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
        <View style={{ width: avatarSize(), marginTop: avatarLift() }}>{props.avatar}</View>
      </If>
      <View style={{ maxWidth: columnMax() }} classList={{ 'items-end': outgoing(), 'items-start': !outgoing() }}>
        <If when={header()}>
          <If
            when={!TOUCH}
            else={
              // 手机：对方的名字在顶栏，气泡上只给我方（坐席、AI）标名；时间由消息流的时间分隔承担
              <If when={outgoing() ? props.author : undefined}>
                {(name) => (
                  <Text testID={props.authorTestID} class={`${TEXT_SIZE.small} font-medium text-muted-foreground mb-1 px-1 truncate`}>
                    {name()}
                  </Text>
                )}
              </If>
            }
          >
            {/* 头部：名字实色、时间淡一档，中间圆点；我方整行靠右，读序不变 */}
            <View class="max-w-full flex-row items-center gap-1.5 mb-1 px-1" style={{ height: HEADER_HEIGHT }}>
              <If when={props.author}>
                {(name) => (
                  <Text testID={props.authorTestID} class={`shrink min-w-0 truncate ${TEXT_SIZE.small} font-medium text-foreground`}>
                    {name()}
                  </Text>
                )}
              </If>
              <If when={props.author && props.meta}>
                <Text class={`${TEXT_SIZE.small} text-text-tertiary`}>·</Text>
              </If>
              <If when={props.meta}>
                {(meta) => (
                  <View tooltip={textTooltip(props.metaTooltip)} class="shrink-0">
                    <Text testID={props.metaTestID} class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{meta()}</Text>
                  </View>
                )}
              </If>
            </View>
          </If>
        </If>
        <View class="relative max-w-full flex-row items-center gap-2" onLayout={(e) => {
          bubbleWidth.set(e.bounds.size.width)
          bubbleHeight.set(e.bounds.size.height)
        }}>
          {props.leading}
          <View class="shrink min-w-0">{props.children}</View>
          <If when={showBar()}>
            <View
              testID={props.actionsTestID}
              onLayout={(e) => barHeight.set(e.bounds.size.height)}
              class={`absolute flex-row items-center p-0.5 gap-0.5 ${FLOAT_CLASS}`}
              style={barStyle()}
            >
              <If when={barMeta()}>
                {(meta) => (
                  <View tooltip={textTooltip(props.metaTooltip)} class="px-1.5">
                    <Text testID={props.metaTestID} class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{meta()}</Text>
                  </View>
                )}
              </If>
              {props.actions}
            </View>
          </If>
        </View>
        {props.below}
        {props.footer}
      </View>
    </View>
  )
}
