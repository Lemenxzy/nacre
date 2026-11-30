import { Text, View, cleanup, signal } from 'nsh'
import { FLOAT_TIP_CLASS, tipStyle } from './surface'
import type { JSX } from 'nsh'
import { HoverCard, Tooltip, AlertDialog } from 'nsh/base'
import { Icon } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { uiText } from '../text'

export type HelpTipProps = { text: string; testID?: string }
/** 多个动作共用一个触发器时，每条说明分别配上自己的快捷键。 */
export type TooltipContent = string | readonly { label: string; shortcut: string }[]

/**
 * 自定义内容 tooltip 的外观：照 macOS 帮助提示（help tag），不透明 `popover` 面 + 1pt 描边 + 近投影，深色下是深灰而不是反色白块；
 * 面和投影在 `tipStyle()` 里，`TOOLTIP_CLASS` 一定配它用（`<Tooltip class={TOOLTIP_CLASS} style={tipStyle()}>`）。
 * 进场淡入并从触发器一侧挪近 2pt，退场只淡出，都是 100（components.md Tooltip）。
 */
export const TOOLTIP_CLASS = `max-w-[280px] px-2 py-1 ${FLOAT_TIP_CLASS} motion-safe:transition duration-100 ease-ui`
export const TOOLTIP_TEXT_CLASS = `${TEXT_SIZE.smallLoose} text-popover-foreground`

/** 文字一行能放的宽（气泡最宽 280 − 左右内边距 16） */
const TIP_LINE = 264
/** 文字单行的粗估宽：中日韩全角 1em，其余 0.55em（默认 12pt）。截断判断与提示断行共用，不量真实布局 */
export function estimateTextWidth(text: string, fontSize = 12): number {
  let w = 0
  for (const ch of text) w += /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch) ? fontSize : fontSize * 0.55
  return w
}
/** 提示文字按当前端的字号估宽：桌面 12、触屏 14（TOOLTIP_TEXT_CLASS 走 TEXT_SIZE.smallLoose） */
const TIP_FONT = TOUCH ? 14 : 12
const estimateWidth = (text: string) => estimateTextWidth(text, TIP_FONT)
/** 提示挂在截断的文字上时（`<Text class="truncate" tooltip=…>`），提示里的字会继承单行截断：写回「行数不限」 */
export const TIP_TEXT_STYLE = { numberOfLines: 0, textOverflow: 'clip' as const }

export function tooltipTextClass(_text: string): string {
  return TOOLTIP_TEXT_CLASS
}

/**
 * 长文字自己折成多行（用 \n）：NSH 的提示气泡按单行量高，文字不会自动折行，限宽、定宽、numberOfLines 都只是裁掉
 * （评分系列 B 第四轮实测，FINDINGS 64）。按 264 的行宽粗估断行，已有的 \n 保留；用户数据在提示里能看全（component-standard.md §6）
 */
export function wrapTipText(text: string): string {
  return wrapToWidth(text, TIP_LINE)
}

function wrapToWidth(text: string, width: number): string {
  return text
    .split('\n')
    .map((line) => {
      const total = estimateWidth(line)
      if (total <= width) return line
      // 均衡断行（CSS text-balance）：先算要几行，再按平均行宽断，不让最后一行只剩一两个字
      const lines = Math.ceil(total / width)
      const target = Math.min(width, total / lines + 6)
      const out: string[] = []
      let cur = ''
      let w = 0
      for (const ch of line) {
        const cw = estimateWidth(ch)
        // 到了平均行宽就断（最后一行吃剩下的）；任何一行都不超过气泡行宽，超了照断，免得被裁
        if (cur && ((w + cw > target && out.length < lines - 1) || w + cw > width)) {
          out.push(cur)
          cur = ''
          w = 0
        }
        cur += ch
        w += cw
      }
      if (cur) out.push(cur)
      return out.join('\n')
    })
    .join('\n')
}
/** 进场的起点：弹在下方时从上 2pt 处落下来，弹在上方时从下方升上去 */
export function tooltipStarting(placement: 'top' | 'bottom' = 'bottom'): string {
  return placement === 'top' ? 'opacity-0 translate-y-0.5' : 'opacity-0 -translate-y-0.5'
}

/**
 * 纯文字悬停提示，给 `tooltip` 用。NSH 的 `tooltip` 只认元素且按原样画：传字符串时没有气泡，什么都看不见，
 * 所以一律经这里包成 components.md 的 Tooltip 外观；空串 / undefined 不挂提示。
 * `shortcut` 是快捷键（`⌃⌘S`），排在文案右侧、淡一档，照 macOS 菜单与工具栏提示；不要拼进文案里。
 */
export function textTooltip(
  text: TooltipContent | null | undefined,
  placement: 'top' | 'bottom' = 'bottom',
  shortcut?: string | null,
): JSX.Element | undefined {
  if (!text || !text.length) return undefined
  return <TextHint text={text} placement={placement} shortcut={shortcut} />
}

function TextHint(props: { text: TooltipContent; placement: 'top' | 'bottom'; shortcut?: string | null }) {
  const line = (label: string, key: string) => (
    <View class="flex-row items-center justify-between gap-2">
      <Text class={TOOLTIP_TEXT_CLASS} style={TIP_TEXT_STYLE}>{wrapToWidth(label, Math.max(12, TIP_LINE - 8 - estimateWidth(key)))}</Text>
      <Text class={`shrink-0 ${TEXT_SIZE.smallLoose} text-muted-foreground tabular-nums`}>{key}</Text>
    </View>
  )
  const open = signal(false)
  let over = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const closeAfterLeave = () => {
    clearTimeout(timer)
    timer = setTimeout(() => { if (!over) open.set(false) }, 300)
  }
  cleanup(() => clearTimeout(timer))
  // 关着时不接指针：否则所在 DataTable 单元格整格收不到悬停（FINDINGS 93）
  return (
    <Tooltip open={open()} placement={props.placement} offset={6} class={TOOLTIP_CLASS} style={{ ...tipStyle(), pointerEvents: open() ? 'auto' : 'none' }}
      startingClass={tooltipStarting(props.placement)} endingClass="opacity-0"
      onMouseEnter={() => { over = true; clearTimeout(timer) }}
      onMouseLeave={() => { over = false; closeAfterLeave() }}
      onOpenChange={(e) => {
        clearTimeout(timer)
        if (!e.open && e.reason === 'hover') closeAfterLeave()
        else {
          if (!e.open) over = false
          open.set(e.open)
        }
      }}
    >
      {typeof props.text !== 'string' ? <View>{props.text.map(({ label, shortcut: key }) => line(label, key))}</View>
        : props.shortcut ? line(props.text, props.shortcut)
        : <Text class={tooltipTextClass(props.text)} style={TIP_TEXT_STYLE}>{wrapTipText(props.text)}</Text>}
    </Tooltip>
  )
}

/** 全应用同时只开一个 HelpTip：按下打开的那个不会和指针悬停的另一个叠在一起 */
const openTip = signal<symbol | null>(null)

/** 指标说明 ⓘ：指针停留 500ms 或按下都弹出（网页版同样可点），弹在下方，不压标题行；同一时刻只开一个 */
export function HelpTip(props: HelpTipProps) {
  if (TOUCH) return TouchHelpTip(props)
  const id = Symbol('help-tip')
  let keyboardFocus = false
  const open = () => openTip() === id
  const set = (next: boolean) => {
    if (next) openTip.set(id)
    else if (openTip() === id) openTip.set(null)
  }
  cleanup(() => set(false))
  return (
    <HoverCard
      open={open()}
      openDelay={500}
      closeDelay={300}
      placement="bottom"
      offset={6}
      popupClass={TOOLTIP_CLASS}
      popupStyle={tipStyle()}
      popupStartingClass={tooltipStarting('bottom')}
      popupEndingClass="opacity-0"
      onOpenChange={(event) => {
        if (!event.open && event.reason === 'hover' && keyboardFocus) return
        set(event.open)
      }}
      trigger={
        <View
          role="button"
          testID={props.testID}
          accessibilityLabel={props.text}
          accessibilityState={{ expanded: open() }}
          onFocus={() => { keyboardFocus = true; set(true) }}
          onBlur={() => { keyboardFocus = false; set(false) }}
          onPress={() => set(true)}
          hitSlop={4}
          class={`w-4 h-4 rounded-full items-center justify-center ${TRANSITION.color} ${FOCUS_RING} ${POINTER}`}
        >
          <Icon name="info" size={12} color="muted-foreground" />
        </View>
      }
    >
      <Text testID={props.testID ? `${props.testID}-text` : undefined} class={TOOLTIP_TEXT_CLASS} style={TIP_TEXT_STYLE}>
        {wrapTipText(props.text)}
      </Text>
    </HoverCard>
  )
}

/** 触控端：没有悬停，点 ⓘ 弹系统提示框显示说明（iOS 惯例），一个「知道了」关掉 */
function TouchHelpTip(props: HelpTipProps) {
  return (
    <View // ui-detail-allow pressable-pointer: 只在触屏用，没有指针
      role="button"
      testID={props.testID}
      accessibilityLabel={props.text}
      onPress={() => {
        AlertDialog.show({ description: props.text, actions: [{ id: 'ok', label: uiText('ui.common.ok'), role: 'cancel' }] }).catch(() => {})
      }}
      class={`w-11 h-11 shrink-0 rounded-full items-center justify-center active:opacity-50 ${FOCUS_RING}`}
    >
      <Icon name="info" size={16} color="muted-foreground" />
    </View>
  )
}
