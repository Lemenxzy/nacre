import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { textTooltip } from './HelpTip'
import { Skeleton } from './Skeleton'
import { TILE_CLASS, tileStyle } from './surface'
import { TEXT_SIZE } from './textSize'
import { present, slot } from './slot'

export type StatFigure = {
  label: string
  /** 已格式化的值；加载中不给，显示骨架 */
  value?: string
  /** 值后面淡一档的注（「of 28」「86.3%」） */
  note?: string
  /** 口径说明：悬停标签时显示 */
  help?: string
  /** 值是空占位（–），文字淡一档 */
  muted?: boolean
  /** 和前一项之间画一条竖线：把同一张横条里不同口径的两组数分开 */
  separated?: boolean
  testID?: string
}

export type StatStripProps = {
  items: readonly StatFigure[]
  /**
   * `tile`（默认）：一张卡里小标签在上、20 号数字在下，自成一段；
   * `inline`：不套卡、一行「标签 值」，跟在页面标题下面当一句补充（Panelo dashboard-pages-9 的副标题行）
   */
  variant?: 'tile' | 'inline'
  /**
   * 只对 `inline` 生效。`body`（默认）：13 号，行高按小号控件留足，跟在页面标题下当一行补充；
   * `small`：12 号、行高随字，放进卡片标题行这类已有行高的位置（看板「今日」卡的「首次上线 08:12」）
   * @default 'body'
   */
  size?: 'body' | 'small'
  /** 行尾（右对齐）：一个要处理的数或一个动作 */
  trailing?: JSX.Element
  /** 整条的读屏名（「今天」） */
  accessibilityLabel?: string
  testID?: string
}

/**
 * 行内一项：淡色标签 + 正文色的值。两段同字号、按中线对齐：中文标签与西文数字走不同字体，
 * 按基线对齐会因两种字体的度量差出几像素（繁体下明显，2026-12-03 用户截图）
 */
function InlineFigure(props: { item: StatFigure; size: 'body' | 'small' }) {
  const text = () => (props.size === 'small' ? TEXT_SIZE.small : TEXT_SIZE.body)
  return (
    <View testID={props.item.testID} accessible role="text" accessibilityLabel={`${props.item.label} ${props.item.value ?? ''} ${props.item.note ?? ''}`.trim()} class="flex-row items-center gap-1.5 min-w-0">
      <Text class={`${text()} text-muted-foreground`} tooltip={textTooltip(props.item.help)}>
        {props.item.label}
      </Text>
      <If when={props.item.value !== undefined} else={<Skeleton class="h-3 w-10 self-center" />}>
        <Text class={`${text()} font-medium tabular-nums`} classList={{ 'text-foreground': props.item.muted !== true, 'text-muted-foreground': props.item.muted === true }}>
          {props.item.value ?? ''}
        </Text>
      </If>
      <If when={props.item.note}>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{props.item.note ?? ''}</Text>
      </If>
    </View>
  )
}

function Figure(props: { item: StatFigure }) {
  return (
    <View testID={props.item.testID} accessible role="text" accessibilityLabel={`${props.item.label} ${props.item.value ?? ''} ${props.item.note ?? ''}`.trim()} class="gap-1 min-w-0">
      <Text class={`${TEXT_SIZE.caption} font-medium text-muted-foreground`} tooltip={textTooltip(props.item.help)}>
        {props.item.label}
      </Text>
      <View class="flex-row items-baseline gap-1.5">
        <If when={props.item.value !== undefined} else={<Skeleton class="h-7 w-14" />}>
          <Text class={`${TEXT_SIZE.heading} font-semibold tracking-tight tabular-nums`} classList={{ 'text-foreground': props.item.muted !== true, 'text-muted-foreground': props.item.muted === true }}>
            {props.item.value ?? ''}
          </Text>
        </If>
        <If when={props.item.note}>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{props.item.note ?? ''}</Text>
        </If>
      </View>
    </View>
  )
}

/**
 * 统计横条（Panelo dashboard-pages-11 的「Today in numbers」）：一张卡里一行数字，小标签在上、20 号数字在下、注淡一档。
 * 放同一口径的几个数（今天的在线时长、小休、挂起）；口径不同的两组用 separated 隔一条竖线；行尾放要处理的那个数或动作。
 * 窄了自动换行。只读，每项是一个读屏元素
 */
export function StatStrip(props: StatStripProps) {
  const inline = () => props.variant === 'inline'
  const small = () => props.size === 'small'
  const trailing = slot(() => props.trailing)
  return (
    <View
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      class="flex-row flex-wrap"
      classList={{
        [`items-end gap-x-8 gap-y-4 px-5 py-4 ${TILE_CLASS}`]: !inline(),
        // 行高按小号控件留足，且整行在这个高度里居中（换行容器默认把行贴顶）：行尾有没有动作（「回复等最久的」），文字都在同一条水平线上
        'items-center content-center gap-x-5 gap-y-2': inline(),
        'min-h-(--control-h-sm)': inline() && !small(),
      }}
      style={inline() ? undefined : tileStyle()}
    >
      <Each of={props.items} key={(item) => item.label}>
        {(item) => (
          <>
            <If when={item().separated}>
              <View class="w-px self-stretch bg-border" />
            </If>
            <If when={inline()} else={<Figure item={item()} />}>
              <InlineFigure item={item()} size={small() ? 'small' : 'body'} />
            </If>
          </>
        )}
      </Each>
      <If when={present(trailing())}>
        <View class="ml-auto">{trailing() as JSX.Element}</View>
      </If>
    </View>
  )
}
