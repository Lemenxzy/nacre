import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { textTooltip } from './HelpTip'
import { Chevron, FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'

/**
 * 标题行的外观：
 * - `default`：12pt medium 前景色，内容里的小分组（质检结果、备注）
 * - `group`：12pt medium 次要色，整行悬停 hover-tint，列表的分组头（会话分组、通话分组、工具箱分类）
 * - `subtle`：12pt 常规次要色，正文旁的次要说明行（智能回答的推理、来源、工具、引用）
 * - `section`：13pt semibold 前景色，箭头带 20pt 悬停底，面板分区头（右栏分区、快捷语分类）
 */
export type DisclosureVariant = 'default' | 'group' | 'subtle' | 'section'

export type DisclosureProps = {
  /** 分组标题，单行截断、悬停看全文 */
  title: string
  expanded: boolean
  onPress: () => void
  disabled?: boolean
  /** 外观，默认 `default` */
  variant?: DisclosureVariant
  /** 箭头在行首（访达的展开三角，默认）还是行尾（附加说明行、面板分区头） */
  chevron?: 'start' | 'end'
  /** 标题前的图标或任意节点（图标 13 / 14，`muted-foreground`） */
  leading?: JSX.Element
  /** 紧跟标题的小字：条数、徽标 */
  suffix?: JSX.Element
  /** 行尾右对齐的附加：状态图标、元信息文字；窄时先收缩它，在行尾箭头左边 */
  trailing?: JSX.Element
  /** 与标题同一行、在展开按钮之外的独立操作（清空、新建）：点它不切换展开 */
  actions?: JSX.Element
  /** 读屏名；不给时读标题 */
  accessibilityLabel?: string
  /** 悬停展开按钮时的提示（如「收起」/「展开」）；标题文字截断时仍悬停看全文 */
  tooltip?: string
  testID?: string
  /** 根节点的布局类（高度、内边距、外边距、整行悬停底） */
  class?: string
}

const TITLE: Record<DisclosureVariant, string> = {
  default: `${TEXT_SIZE.small} font-medium text-foreground`,
  group: `${TEXT_SIZE.small} font-medium text-muted-foreground`,
  subtle: `${TEXT_SIZE.small} text-muted-foreground`,
  section: `${TEXT_SIZE.body} font-semibold text-foreground`,
}

const BUTTON: Record<DisclosureVariant, string> = {
  default: 'py-0.5 rounded-sm',
  group: 'py-0.5 rounded-sm',
  subtle: 'py-1 rounded-sm',
  // 点击区向四周外扩 4，与 20pt 箭头底同心
  section: '-m-1 p-1 rounded-md',
}

/**
 * 展开收起的标题行：箭头 + 可选前置图标 + 标题 + 紧跟标题的小字 + 行尾附加，整段是一个展开按钮；`actions` 在按钮外、同一行。
 * 没有底，按下文字淡到 70%（文字按钮不缩放），焦点环 2pt，禁用 40%；`group` 变体整行悬停 hover-tint，`section` 变体箭头带 20pt 悬停底。
 * 箭头在行首时，箭头后的 18（12 + 间距 6）是正文的缩进：分组下的说明行写 `pl-[18px]` 与标题文字对齐。
 * 只管标题这一行，内容的开合由调用方用 `Collapsible` 或 `If` 接 `expanded`。
 */
export function Disclosure(props: DisclosureProps) {
  const variant = () => props.variant ?? 'default'
  const chevron = () => (
    <If
      when={variant() === 'section'}
      else={<Chevron open={props.expanded} />}
    >
      <View class={`shrink-0 w-5 h-5 items-center justify-center rounded-md ${TRANSITION.color} group-hover:bg-muted`}>
        <Chevron open={props.expanded} />
      </View>
    </If>
  )
  return (
    <View
      class={`shrink min-w-0 flex-row items-center gap-2 ${TRANSITION.color} ${props.class ?? ''}`}
      classList={{ 'hover:bg-hover-tint': variant() === 'group' && props.disabled !== true }}
    >
      <View
        role="button"
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel ?? props.title}
        accessibilityState={{ expanded: props.expanded, disabled: props.disabled === true }}
        disabled={props.disabled}
        tooltip={textTooltip(props.tooltip)}
        onPress={() => props.onPress()}
        class={`group grow shrink min-w-0 self-stretch flex-row items-center gap-1.5 ${TOUCH ? 'min-h-11 py-1 rounded-md' : BUTTON[variant()]} ${TRANSITION.fade} active:opacity-70 disabled:opacity-40 ${FOCUS_RING} ${POINTER}`}
      >
        <If when={props.chevron !== 'end'}>{chevron()}</If>
        <If when={props.leading}>
          <View class="shrink-0">{props.leading}</View>
        </If>
        <Text class={`shrink min-w-0 truncate ${TITLE[variant()]}`} tooltip={textTooltip(props.title)}>
          {props.title}
        </Text>
        <If when={props.suffix}>
          <View class="shrink-0 flex-row items-center">{props.suffix}</View>
        </If>
        {/* 行尾附加先于标题收缩：标题只在附加缩到 0 后才截断 */}
        <View class="grow min-w-0 flex-row items-center justify-end gap-1.5" style={{ flexShrink: 1000 }}>
          <If when={props.trailing}>{props.trailing}</If>
        </View>
        <If when={props.chevron === 'end'}>{chevron()}</If>
      </View>
      <If when={props.actions}>
        <View class="shrink-0 flex-row items-center gap-1">{props.actions}</View>
      </If>
    </View>
  )
}

export type DisclosureRowProps = {
  expanded: boolean
  onPress: () => void
  disabled?: boolean
  /** 读屏名；不给时读屏念行内文字 */
  accessibilityLabel?: string
  testID?: string
  /** 根节点的布局类 */
  class?: string
  /** 行的内容（时间、标签、状态、摘要），由调用方排；展开后的详情放在行外 */
  children?: JSX.Element
}

/**
 * 整行可点、点开看详情的记录行（通话记录卡的头）：内边距 10 / 8、行间 4，圆角 10 与外面的卡同心。
 * 透明底：悬停 hover-tint、按下 selected-tint；是行，按下不缩放（component-standard.md §3）；焦点环 2pt；禁用 40%。
 * 行里自己放 chevron（`chevron-right` / `chevron-down`，`muted-foreground`）。
 */
export function DisclosureRow(props: DisclosureRowProps) {
  return (
    <View
      role="button"
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ expanded: props.expanded, disabled: props.disabled === true }}
      disabled={props.disabled}
      onPress={() => props.onPress()}
      class={`${TOUCH ? 'min-h-12 justify-center px-3 py-2.5' : 'px-2.5 py-2'} gap-1 rounded-lg ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint disabled:opacity-40 ${FOCUS_RING} ${props.class ?? ''} ${POINTER}`}
    >
      {props.children}
    </View>
  )
}
