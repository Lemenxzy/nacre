import { Text, View, computed } from 'nsh'
import { POINTER } from './motion'
import type { JSX } from 'nsh'
import { textTooltip } from './HelpTip'
import { Icon } from './Icon'
import { IconButton } from './IconButton'
import { TEXT_SIZE } from './textSize'

/**
 * 栏头的两档（layout.md「栏头」：高 48，左右 13，底部 1pt `border`）：
 * - `pane`：布局里的一栏（右栏、通话信息栏、工具箱），标题 13 medium，与正文同号，不抢内容
 * - `panel`：浮层与抽屉的面板头（通知、下载中心、详情抽屉），标题 16 medium，同标题条的页面标题
 */
export type PaneHeaderSize = 'pane' | 'panel'

export type PaneHeaderBack = {
  /** 读屏名与悬停提示；`compact` 时只显示箭头，否则显示「‹ 标签」（多级抽屉的「返回 上一层」） */
  label: string
  onPress: () => void
  compact?: boolean
}

export type PaneHeaderProps = {
  /** 标题；不给时由 children 占标题区（会话头的身份、列表栏的搜索框） */
  title?: string
  size?: PaneHeaderSize
  /** 标题后的次要信息：文字与数字 muted、等宽，空间不够先截断它；也可以放计数等小元素（同样可收缩） */
  detail?: string | number | JSX.Element
  back?: PaneHeaderBack
  /** 右侧动作，按 sm 档放 Button / IconButton；关闭钮用 close，不放这里 */
  actions?: JSX.Element
  /** 最右的关闭钮；有它时右内边收到 8，让 28 的图标钮正对下面内容的右缘 */
  close?: { label: string; onPress: () => void }
  /** 底部 1pt 分隔线，默认有；浮层里紧接着页签或内容自带上边线时关掉 */
  divider?: boolean
  /** 自定义标题区，替换 title 与 detail */
  children?: JSX.Element
  /** 前缀：生成 `-bar`（整行）、`-return`、`-title`、`-detail`、`-close` */
  testID?: string
}

function BackButton(props: { back: PaneHeaderBack; testID?: string }) {
  return (
    <If
      when={!props.back.compact}
      else={<IconButton icon="arrow-left" label={props.back.label} testID={props.testID} class="-ml-2 shrink-0" onPress={() => props.back.onPress()} />}
    >
      {/* 上一层标题可能很长（通话详情），返回先收缩截断，标题和右侧按钮不被挤出；完整文字在悬停提示与读屏名里 */}
      <View
        testID={props.testID}
        role="button"
        accessibilityLabel={props.back.label}
        tooltip={textTooltip(props.back.label)}
        class={`flex-row items-center gap-1 h-(--control-h-sm) pl-1 pr-2 -ml-2 min-w-0 shrink max-w-[45%] rounded-(--r-control-sm) hover:bg-muted active:bg-secondary-hover focus-visible:ring-[1.5px] focus-visible:ring-ring ${POINTER}`}
        onPress={() => props.back.onPress()}
      >
        <Icon name="chevron-left" size={14} color="muted-foreground" />
        <Text class={`min-w-0 shrink truncate ${TEXT_SIZE.small} font-medium text-foreground`}>{props.back.label}</Text>
      </View>
    </If>
  )
}

/** 插槽里的取值函数（条件渲染）取到底，拿到实际内容；数组逐项取 */
function resolveSlot(v: unknown): unknown {
  let x = v
  for (let k = 0; typeof x === 'function' && k < 4; k++) x = (x as () => unknown)()
  return Array.isArray(x) ? x.map(resolveSlot) : x
}

/** 取到底之后还有可渲染的内容：false、空串、没渲染的分支、全空的数组都算没有 */
const present = (v: unknown): boolean =>
  v !== undefined && v !== null && v !== false && v !== '' && !(Array.isArray(v) && !v.some(present))

/**
 * 插槽缓存成取到底的值：判断与渲染用同一份，子树只建一次（插槽是 getter，条件渲染给的又是取值函数，
 * 多读一次就多建一棵子树，effect、订阅跟着翻倍）。值随依赖变化重新计算，渲染时照样响应。
 */
const slot = (read: () => unknown) => computed(() => resolveSlot(read()))

/** 标题区：title + detail。detail 只在这里建，children 替换掉标题区时它不存在，不会在看不见的地方订阅数据 */
function TitleArea(props: { title?: string; detail?: PaneHeaderProps['detail']; titleClass: string; id: (part: string) => string | undefined }) {
  const detail = slot(() => props.detail)
  const detailText = () => {
    const v = detail()
    return typeof v === 'string' || typeof v === 'number' ? String(v) : undefined
  }
  return (
    <View class="flex-1 min-w-0 flex-row items-baseline gap-2">
      <Text testID={props.id('title')} class={`shrink min-w-0 truncate ${props.titleClass} font-medium text-foreground tabular-nums`}>
        {props.title ?? ''}
      </Text>
      <If when={present(detail())}>
        {/* 文字与数字进 Text；元素进 View：只占标题之后剩下的宽、内容靠左不拉伸，长内容自己截断，不挤掉标题和右侧按钮 */}
        <If
          when={detailText() !== undefined}
          else={<View testID={props.id('detail')} class="flex-1 basis-0 min-w-0 overflow-hidden self-center items-start">{detail() as JSX.Element}</View>}
        >
          <Text testID={props.id('detail')} class={`shrink-[2] min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
            {detailText() ?? ''}
          </Text>
        </If>
      </If>
    </View>
  )
}

export function PaneHeader(props: PaneHeaderProps) {
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  const titleClass = () => (props.size === 'panel' ? TEXT_SIZE.title : TEXT_SIZE.body)
  const children = slot(() => props.children)
  const actions = slot(() => props.actions)
  return (
    <View
      testID={id('bar')}
      class="flex-row items-center h-12 shrink-0 pl-(--space-panel) gap-2"
      classList={{ 'pr-2': !!props.close, 'pr-(--space-panel)': !props.close, 'border-b border-border': props.divider !== false }}
    >
      <If when={props.back}>{(back) => <BackButton back={back()} testID={id('return')} />}</If>
      <If
        when={!present(children())}
        else={<View class="flex-1 min-w-0 flex-row items-center gap-2">{children() as JSX.Element}</View>}
      >
        <TitleArea title={props.title} detail={props.detail} titleClass={titleClass()} id={id} />
      </If>
      {/* 条件动作都没渲染、又没有关闭钮时不留空的动作区，免得多出一个 gap 让标题提前截断 */}
      <If when={present(actions()) || props.close}>
        <View class="flex-row items-center gap-1 shrink-0">
          {actions() as JSX.Element}
          <If when={props.close}>
            {(close) => <IconButton icon="close" label={close().label} testID={id('close')} onPress={() => close().onPress()} />}
          </If>
        </View>
      </If>
    </View>
  )
}
