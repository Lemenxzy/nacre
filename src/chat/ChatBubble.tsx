import { Canvas, Text, View, token } from 'nsh'
import type { JSX } from 'nsh'
import { textTooltip } from '../HelpTip'
import type { ColorToken } from '../Icon'
import { mixHex } from '../surface'
import { FOCUS_RING, POINTER } from '../motion'
import type { ChatSide } from './ChatMessage'
import { TEXT_SIZE, TOUCH } from '../textSize'
import { BUBBLE_PX } from './bubbleMetrics'

export type ChatBubbleProps = {
  side: ChatSide
  /**
   * 在一组里的位置（Telegram 的成组圆角）：外侧一律大圆角；组内相邻的气泡在发送方那一侧（对方左、我方右）的角收小，连成一串。
   * first：组首，发送方一侧的上角保持大圆角；last：组尾，发送方一侧的下角接尾巴。都不给是单独一条普通气泡（没有尾巴，通话转写这类用）
   */
  first?: boolean
  last?: boolean
  /**
   * filled（默认）是左右气泡：对方 bubble-other 底（浅色是 iMessage 那种浅灰），我方 bubble-self 底（页面底叠一点品牌色）；消息流不铺底色；
   * attachment 放文件行、音视频、卡片消息：同 filled 的底与内边距，内容直接就是气泡内容（不再嵌一层卡片），时间单独一行靠右；
   * compact 缩小纵向内边距并保留 1pt 描边；media 用在单张图片：图片放进同色气泡里，四周 4 的窄边、同心圆角，组尾的尾巴长在外层气泡上
   */
  variant?: 'filled' | 'attachment' | 'compact' | 'media'
  /** 组首气泡第一行的名字（半粗）；组内其余气泡不给 */
  author?: string
  authorTestID?: string
  /**
   * 名字的颜色，一人一色（Telegram）：应用按人的稳定 id 从人名色板取（同字母头像的取号）。
   * 不给时按一侧取 bubble-other-accent / bubble-self-accent
   */
  authorColor?: ColorToken
  /**
   * 名字后的发送方角色，写成「名字 · AI」：只给靠左右位置和气泡底色分不出来的角色（AI、系统这类和坐席同在我方一侧、不是真人坐席的），
   * 客户、坐席不写（位置和底色已经说清楚，再写一遍是重复信息）。只跟着 author 显示；角色由应用按发送方枚举给，不按名字推断
   */
  authorTag?: string
  authorTagTestID?: string
  /**
   * 引用块（ChatReplyReference）：在名字之后、正文之上，单独占一行、撑满气泡的内容宽；气泡右下角的时间只跟正文排，不挂在引用块旁边。
   * 没有引用时不给（给了就留出与正文的间距）
   */
  quote?: JSX.Element
  /** 当前句。传入后切换时保留相同的描边宽度 */
  current?: boolean
  /** 提供时可用鼠标、Return 或 Space 激活 */
  onPress?: () => void
  accessibilityLabel?: string
  tooltip?: string
  /**
   * 描边颜色类（如质检命中 `border-destructive`）：给了就沿气泡边描这一圈。描边画在气泡边上、不占位，
   * 不改气泡尺寸，结果晚到也不重排；compact 本来就有描边，只换颜色
   */
  borderClass?: string
  /**
   * 气泡右下角的小号时间（应用格式化，如「18:06」）：正文放得下就和最后一行并排，放不下换到下一行靠右，不会压住正文；
   * 单张图片（media）浮在图片右下角的暗底上；attachment 单独一行靠右
   */
  time?: string
  /** 时间的悬停提示（完整时间，含秒） */
  timeTooltip?: string
  timeTestID?: string
  /** 跟在时间后面的送达状态（ChatDeliveryIndicator size="sm"），只给我方消息 */
  status?: JSX.Element
  testID?: string
  children: JSX.Element
}

/** 尾巴的宽（伸出气泡外的部分）与高 */
const TAIL_W = 6
const TAIL_H = 12
/** 尾巴画布伸进气泡里的一截，盖住接缝 */
const TAIL_OVERLAP = 2
/** 图片气泡的窄边（WhatsApp）：图片放在气泡底里、四周留这一圈，里层圆角 = 外层圆角 − 这圈（与 p-1 同值） */
const MEDIA_INSET = 4
/** 外层的三档圆角，与 rounded-2xl（18）、组内相邻处 rounded-sm（6）、接尾巴的直角同值；里层按它们减去窄边 */
const OUTER_RADIUS = 18
const OUTER_RADIUS_GROUPED = 6
/** 图片气泡里名字、引用块的左右内边距：加上窄边 4，和文字气泡的 BUBBLE_PX 同一条左缘 */
const MEDIA_PX = TOUCH ? 'px-2.5' : 'px-2'

/** 气泡里文字的颜色：我方跟随 bubble-self 底，当前句用普通前景。variant 保留给调用方传，各变体的字都直接排在气泡底上 */
export function chatTextClass(side: ChatSide, current = false, _variant?: ChatBubbleProps['variant']): string {
  if (side !== 'outgoing' || current) return 'text-foreground'
  return 'text-bubble-self-foreground'
}

/** 没有按人取色时名字与引用竖条的颜色：对方 bubble-other-accent，我方 bubble-self-accent */
export function chatAccent(side: ChatSide): ColorToken {
  return side === 'outgoing' ? 'bubble-self-accent' : 'bubble-other-accent'
}

/** 人名色在这一侧气泡底上的 10% 淡底（引用块的底），混成实色，不靠半透明叠色 */
export function chatTint(side: ChatSide, color: ColorToken): string {
  return mixHex(token(side === 'outgoing' ? 'bubble-self' : 'bubble-other') as string, token(color) as string, 0.1)
}

/**
 * 气泡的尾巴：组尾气泡发送方一侧的下角伸出一个弯角（Telegram）。一张小画布、只画一次（颜色跟 token 走，换主题重画），
 * 不在每帧里算；底边与气泡底边齐平，弯的那一边从气泡侧边往外收成尖
 */
function BubbleTail(props: { outgoing: boolean }) {
  const width = TAIL_W + TAIL_OVERLAP
  return (
    <Canvas
      testID="bubble-tail"
      style={{ position: 'absolute', bottom: 0, width, height: TAIL_H, pointerEvents: 'none', ...(props.outgoing ? { right: -TAIL_W } : { left: -TAIL_W }) }}
      draw={(cx) => {
        // 按对方（尖朝左）画，我方左右翻过来
        const x = (v: number) => (props.outgoing ? width - v : v)
        cx.fillStyle = token(props.outgoing ? 'bubble-self' : 'bubble-other')
        cx.beginPath()
        cx.moveTo(x(width), 0)
        cx.lineTo(x(TAIL_W), 0)
        cx.bezierCurveTo(x(TAIL_W), TAIL_H * 0.55, x(TAIL_W * 0.55), TAIL_H * 0.85, x(0), TAIL_H)
        cx.lineTo(x(width), TAIL_H)
        cx.closePath()
        cx.fill()
      }}
    />
  )
}

/** 消息气泡的表面：底色、成组圆角、尾巴、描边、名字与右下角时间；里面放什么由应用决定 */
export function ChatBubble(props: ChatBubbleProps) {
  const outgoing = () => props.side === 'outgoing'
  const variant = () => props.variant ?? 'filled'
  // 两端同一档 18（macOS「信息」的气泡约 16–18）；组内相邻处收成 sm 6
  const radius = 'rounded-2xl'
  const grouped = () => props.first !== undefined || props.last !== undefined
  const tailed = () => props.last === true && variant() !== 'compact' && !props.current
  // 发送方一侧的两个角：组内相邻处收小；组尾接尾巴的下角收成直角，和尾巴的底边连上
  const corners = () => {
    if (!grouped()) return ''
    const topClass = props.first === true ? '' : outgoing() ? 'rounded-tr-sm' : 'rounded-tl-sm'
    const bottomClass = tailed() ? (outgoing() ? 'rounded-br-none' : 'rounded-bl-none') : props.last === true ? '' : outgoing() ? 'rounded-br-sm' : 'rounded-bl-sm'
    return `${topClass} ${bottomClass}`
  }
  // 图片的里层圆角：外层每个角减去窄边（同心）；组内相邻处 6 − 4 = 2，接尾巴的角是直角
  const innerRadii = () => {
    const at = (corner: 'top' | 'bottom') => {
      if (!grouped()) return OUTER_RADIUS
      if (corner === 'top') return props.first === true ? OUTER_RADIUS : OUTER_RADIUS_GROUPED
      if (tailed()) return 0
      return props.last === true ? OUTER_RADIUS : OUTER_RADIUS_GROUPED
    }
    const inner = (outer: number) => Math.max(0, outer - MEDIA_INSET)
    const near = { top: inner(at('top')), bottom: inner(at('bottom')) }
    const far = inner(OUTER_RADIUS)
    return outgoing()
      ? { borderTopLeftRadius: far, borderBottomLeftRadius: far, borderTopRightRadius: near.top, borderBottomRightRadius: near.bottom }
      : { borderTopRightRadius: far, borderBottomRightRadius: far, borderTopLeftRadius: near.top, borderBottomLeftRadius: near.bottom }
  }
  // 质检这类描边：沿气泡边画一圈不占位的框（compact 自带描边，直接换颜色）
  const ring = () => (variant() === 'compact' || props.current ? '' : (props.borderClass ?? ''))
  // 我方气泡只靠底色区分，不另描边：底色加描边读成廉价的双层边（2026-12-08 用户）
  const border = () => {
    // 选中（可选的气泡）：1pt control-border 勾出整个气泡，底色比悬停深一档（2026-11-27 组件交互复评）
    if (props.current) return 'border border-control-border'
    if (variant() === 'compact') return `border ${props.borderClass ?? 'border-border'}`
    return props.current !== undefined ? 'border border-transparent' : ''
  }
  const fill = () => (props.current ? 'bg-secondary-pressed' : outgoing() ? 'bg-bubble-self' : 'bg-bubble-other')
  const surface = () => {
    // 图片放在气泡底里（WhatsApp），四周留 4 的窄边；裁剪放在里层，外层不裁，尾巴才能伸出气泡外、和底色连成一片
    if (variant() === 'media') return `p-1 ${fill()}`
    return `${BUBBLE_PX} ${variant() === 'compact' ? 'py-1.5' : TOUCH ? 'py-2.5' : 'py-2'} ${fill()}`
  }
  const hasMeta = () => !!(props.time || props.status)
  const nameColor = () => props.authorColor ?? chatAccent(props.side)
  // 引用块：竖条与名字、正文同一条左缘；名字到引用、引用到正文都是 6，没有名字时顶边就是气泡内边距 8
  const quote = (pad: string, top: () => string) => (
    <If when={props.quote}>
      <View class={`self-stretch mb-1.5 ${pad} ${top()}`}>
        {props.quote}
      </View>
    </If>
  )
  // 名字行：「名字 · 角色」。名字长先截名字，角色整段保留
  const name = (pad: string) => (
    <If when={props.author}>
      {(author) => (
        <View class={`flex-row items-center gap-1 min-w-0 ${pad}`}>
          <Text testID={props.authorTestID} class={`${TEXT_SIZE.small} font-semibold truncate shrink min-w-0`} style={{ color: token(nameColor()) as string }}>
            {author()}
          </Text>
          <If when={props.authorTag}>
            {(tag) => (
              <Text testID={props.authorTagTestID} class={`${TEXT_SIZE.small} shrink-0 text-muted-foreground`}>
                {`· ${tag()}`}
              </Text>
            )}
          </If>
        </View>
      )}
    </If>
  )
  // 时间与送达状态：两侧都用次要色实色（不靠透明度；坐席气泡是中性底，muted-foreground 在四套皮肤上都 ≥ 5:1）；图片上是暗底白字
  const meta = (overlay: boolean) => (
    <View class="shrink-0 flex-row items-center gap-1" classList={{ 'pl-2': !overlay }}>
      <If when={props.time}>
        {(time) => (
          <View tooltip={textTooltip(props.timeTooltip)}>
            <Text
              testID={props.timeTestID}
              class={`${TEXT_SIZE.caption} tabular-nums`}
              classList={{
                'text-media-foreground': overlay,
                'text-muted-foreground': !overlay,
              }}
            >
              {time()}
            </Text>
          </View>
        )}
      </If>
      {props.status}
    </View>
  )
  return (
    <View testID={props.testID} role={props.onPress ? 'button' : undefined}
      focusable={props.onPress ? true : undefined} accessibilityLabel={props.accessibilityLabel}
      accessibilityState={props.current === undefined ? undefined : { selected: props.current }}
      tooltip={textTooltip(props.tooltip)} onPress={props.onPress}
      class={`relative min-w-0 max-w-full ${radius} ${surface()} ${border()} ${corners()} ${props.onPress ? `${FOCUS_RING} ${POINTER}` : ''}`}>
      <If when={variant() === 'attachment'}>
        {/* 文件行、卡片直接排在气泡底上（Telegram 的文件气泡），时间单独一行靠右，不挤文件行尾的操作 */}
        {name('pb-0.5')}
        {quote('', () => (props.author ? 'mt-1' : ''))}
        <View class="min-w-0 max-w-full">{props.children}</View>
        <If when={hasMeta()}>
          <View class="flex-row justify-end pt-0.5 pb-0.5">{meta(false)}</View>
        </If>
      </If>
      <If when={variant() === 'media'}>
        {/* 名字、引用块在图片上方，和文字气泡同一条左缘（窄边 4 + 8 = 12）、同样的顶边 8；图片按同心圆角裁剪，时刻胶囊压在图片右下角 */}
        {name(`${MEDIA_PX} pt-1 pb-1.5`)}
        {quote(MEDIA_PX, () => (props.author ? '' : 'mt-1'))}
        <View class="relative min-w-0 max-w-full overflow-hidden" style={innerRadii()}>
          {props.children}
          <If when={hasMeta()}>
            <View class="absolute right-1.5 bottom-1.5 rounded-full bg-scrim px-1.5">{meta(true)}</View>
          </If>
        </View>
      </If>
      <If when={variant() === 'filled' || variant() === 'compact'}>
        {name('pb-0.5')}
        {quote('', () => (props.author ? 'mt-1' : ''))}
        <If when={hasMeta()} else={props.children}>
          {/*
            正文与时间同一行放得下就并排（时间贴最后一行底），放不下时间整个折到下一行靠右：正文不收缩（shrink-0，最宽撑满气泡），
            放不下的是时间这一项，交给换行排版，不会压住正文；不量宽度
          */}
          <View class="flex-row flex-wrap items-end">
            <View class="shrink-0 min-w-0 max-w-full">{props.children}</View>
            {/* 时刻 11pt、正文 13pt 底边对齐时，时刻的基线比正文低约 2：垫 2 让两者落在同一条基线上 */}
            <View class="ml-auto pb-0.5">{meta(false)}</View>
          </View>
        </If>
      </If>
      <If when={tailed()}>
        <BubbleTail outgoing={outgoing()} />
      </If>
      <If when={ring()}>
        <View testID={props.testID ? `${props.testID}-ring` : undefined} class={`absolute ${radius} ${corners()} border ${ring()}`} style={{ left: 0, right: 0, top: 0, bottom: 0, pointerEvents: 'none' }} />
      </If>
    </View>
  )
}
