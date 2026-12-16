import { Text, View } from 'nsh'
import type { Bounds, JSX, ViewRef } from 'nsh'
import { touchCardPadding, touchPageValue, touchTextStyle } from './touch/page'
import { controlHeight, themedGap, themedRadius, tileRadius } from './controlMetrics'
import { TILE_CLASS, outlineCardStyle, tileStyle } from './surface'
import { TEXT_SIZE, TOUCH } from './textSize'
import { present, slot } from './slot'
import { createEdgeSlot, slotIn } from './edgeSlot'
import { CardSurface, SurfaceToneContext } from './cardSurface'
import type { SurfaceTone } from './cardSurface'

export type CardVariant = 'tile' | 'outline' | 'muted'
export type CardSize = 'md' | 'sm' | 'xs'

export type CardProps = {
  /**
   * tile 用于 `plane` 上的看板小卡。触控默认圆角 18，带投影，桌面圆角 14，带细描边。
   * outline 用于同层分组，默认带描边，常规圆角在桌面为 14、触控为 24。
   * muted 用于说明和空数据框，默认圆角在桌面为 10、触控为 18。
   */
  variant?: CardVariant
  /** md / sm 内边距在桌面为 21 / 13，手机默认 16 / 12。手机 md 可用 m-card-inset 调整。xs 用于密集工具卡，内边距 8 × 4，outline 圆角收小。 */
  size?: CardSize
  /** outline 的描边与底色；success 标出需要关注的状态 */
  tone?: 'neutral' | 'success'
  /** outline 默认随语气染底，secondary 用中性底强调描边，inverse 用主色实底 */
  surface?: 'default' | 'secondary' | 'inverse'
  /** 给有名称的分组（例如热线）标注读屏名，子控件保留各自的角色 */
  accessibilityLabel?: string
  /** 子元素之间的间距，md 默认桌面 13、触控 12，sm 8、xs 2，flush 时 0 */
  gap?: number
  /**
   * 不加内边距：内容自带行内边距时用（折叠行 DisclosureRow、列表行、通栏分隔的行），只要外框、底色与圆角。
   * 行要裁进圆角时再加 `class="overflow-hidden"`
   */
  flush?: boolean
  class?: string
  /** 随状态切换的类，例如业务高亮 `{ 'bg-selected-tint': lit() }` */
  classList?: Record<string, boolean | null | undefined>
  /** 拿外框节点：滚动到可见（reveal）、量位置 */
  viewRef?: (node: ViewRef) => void
  /** 外框尺寸变化：按卡宽决定内容排法（图表刻度、放不下时换下拉） */
  onLayout?: (event: { bounds: Bounds }) => void
  testID?: string
  children?: JSX.Element
}

const PADDING: Record<CardSize, string> = { md: TOUCH ? 'p-4' : 'p-(--space-section)', sm: TOUCH ? 'p-3' : 'p-(--space-panel)', xs: 'px-2 py-1' }
const GAP: Record<CardSize, number> = { md: TOUCH ? 12 : 13, sm: 8, xs: 2 }

/**
 * 卡片：页面里所有「一块内容装在一个圆角框里」的唯一写法，不再手写 `rounded-* bg-card border p-*`。
 * 层级见 ADR 0009：plane → tile → float → overlay；outline 是白底上的同层分组，不浮起。
 */
export function Card(props: CardProps) {
  const variant = () => props.variant ?? 'outline'
  const size = (): CardSize => props.size ?? 'md'
  const outline = () => {
    if (props.surface === 'inverse') return 'bg-primary border-primary'
    if (props.surface === 'secondary') return props.tone === 'success' ? 'bg-secondary border-success/60' : 'bg-secondary border-border'
    if (props.tone === 'success') return 'bg-success/10 border-success/40'
    return 'bg-card border-border'
  }
  /** 卡面的颜色 token（给 SurfaceToneContext）：成功色的淡底和 tile 的渐变取最接近的 card */
  const tone = (): SurfaceTone => {
    if (variant() === 'muted') return TOUCH ? 'muted' : 'fill-subtle'
    if (variant() === 'tile') return 'card'
    if (props.surface === 'inverse') return 'primary'
    if (props.surface === 'secondary') return 'secondary'
    return 'card'
  }
  const frame = () => {
    if (variant() === 'tile') return TILE_CLASS
    if (variant() === 'muted') return TOUCH ? 'bg-muted' : 'bg-fill-subtle'
    return `border ${outline()}`
  }
  const radius = () => {
    if (variant() === 'tile') return tileRadius()
    if (variant() === 'muted') return themedRadius(TOUCH ? 18 : 10)
    return themedRadius(size() === 'xs' ? 10 : TOUCH ? 24 : 14)
  }
  const gap = () => props.gap ?? (props.flush ? 0 : themedGap(GAP[size()]))
  const standardOutline = () => variant() === 'outline' && size() !== 'xs' && (props.tone ?? 'neutral') === 'neutral' && (props.surface ?? 'default') === 'default'
  return (
    <View
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      ref={(node) => props.viewRef?.(node)}
      onLayout={props.onLayout ? (e) => props.onLayout?.(e) : undefined}
      class={`${frame()} ${props.flush ? '' : PADDING[size()]} ${props.class ?? ''}`}
      classList={props.classList}
      style={{
        gap: gap(), borderRadius: radius(),
        ...(size() === 'md' && !props.flush ? touchCardPadding() : {}),
        ...(TOUCH && size() !== 'xs' ? { borderCurve: 'continuous' } : {}),
        ...(variant() === 'tile' ? tileStyle() : standardOutline() ? outlineCardStyle() : {}),
      }}
    >
      {/* 卡片色的面（outline 默认底、tile）：里面的手机多行输入框退成浅灰实底，不和卡同色 */}
      <CardSurface.Provider value={variant() === 'tile' || (variant() === 'outline' && (props.tone ?? 'neutral') === 'neutral' && (props.surface ?? 'default') === 'default')}>
        <SurfaceToneContext.Provider value={tone()}>{props.children}</SurfaceToneContext.Provider>
      </CardSurface.Provider>
    </View>
  )
}


export type SectionHeaderProps = {
  title: string
  /** 标题下一行说明，12 muted */
  hint?: string
  /** 标题前的图标 */
  icon?: JSX.Element
  /** 标题后面紧跟的小字或徽标（条数） */
  extra?: JSX.Element
  /** 右侧操作（按钮、开关、状态），与标题行底对齐 */
  action?: JSX.Element
  /**
   * 读屏标题层级：页面 1、栏 2、区块 3、卡内小节 4
   * @default 3（caption 为 4）
   */
  level?: number
  /**
   * 尺寸：`default` 13 semibold 前景色，区块标题；`caption` 11 中粗说明色，卡片里的小节标题（录音、转写、处理记录），
   * 和右栏分组头（Disclosure group）同一种字，图标给 13 说明色；hint 写在标题下一行（同字阶说明色）。挂上后改 size 也会换外观与读屏层级
   */
  size?: 'default' | 'caption'
  testID?: string
}

/**
 * 区块标题：13 semibold 标题 + 可选 12 muted 说明 + 右侧操作。卡片外（设置分区）和卡片内（图表卡、右栏分区）同一个，
 * 字号字重不再各写各的（原有 13 medium / 13 semibold / 16 medium 三种）。行高至少 28（与按钮 sm 同高），操作放得下。
 */
export function SectionHeader(props: SectionHeaderProps) {
  // 触控端行尾槽：操作区里贴着右缘的无底按钮把右内边距挂出去，文字对齐内容右缘（edgeSlot.ts）；只包操作这一个插槽，桌面不提供
  const edge = TOUCH ? createEdgeSlot() : undefined
  const measureEdge = edge ? (e: { bounds: Bounds }) => edge.measure(e.bounds) : undefined
  const row = () => ({ minHeight: controlHeight('sm', 28) })
  const caption = () => props.size === 'caption'
  // 两种尺寸外壳不同：换尺寸时插槽跟着重建一份，不把同一棵子树挪到新外壳里
  const icon = slot(() => (caption(), props.icon))
  const extra = slot(() => (caption(), props.extra))
  const action = slotIn(edge, () => (caption(), props.action))
  return (
    <If
      when={caption()}
      else={
        // 操作与标题行：桌面底对齐（28 的按钮与标题同高）；手机按钮 44 高，底对齐时标题沉到按钮下沿，改成居中（有说明时仍底对齐说明行）
        <View testID={props.testID} style={row()} class={`flex-row gap-3 ${TOUCH && !props.hint ? 'items-center' : 'items-end'}`}>
          <View class="flex-1 min-w-0" style={{ gap: touchPageValue('m-label-gap', 2) }}>
            <View style={row()} class="flex-row items-center gap-1.5">
              <If when={present(icon())}>{icon() as JSX.Element}</If>
              {/* 窄了先让 extra（计数、说明）让位，标题最后才截：原先反过来，标题被挤成「Satis…」而「Evaluations 0」完整（2026-12-03 用户截图） */}
              <Text role="header" style={touchTextStyle('section')} accessibilityLevel={props.level ?? 3} class={`truncate ${TEXT_SIZE.body} font-semibold text-foreground`} classList={{ 'shrink-0': present(extra()), shrink: !present(extra()) }}>{props.title}</Text>
              <If when={present(extra())}>
                <View class="shrink min-w-0 flex-row overflow-hidden">{extra() as JSX.Element}</View>
              </If>
            </View>
            <If when={props.hint}>{(hint) => <Text style={touchTextStyle('supporting')} class={`${TEXT_SIZE.small} text-muted-foreground`}>{hint()}</Text>}</If>
          </View>
          <If when={present(action())}>
            <View style={row()} class="shrink-0 flex-row items-center gap-2" onLayout={measureEdge}>{action() as JSX.Element}</View>
          </If>
        </View>
      }
    >
      {/* 卡内小节：不占 28 的行高，紧贴下面的内容；操作（如有）居中对齐标题行，说明在下一行 */}
      <View testID={props.testID} class="gap-0.5">
        <View class="flex-row items-center gap-1.5">
          <If when={present(icon())}>{icon() as JSX.Element}</If>
          <Text role="header" accessibilityLevel={props.level ?? 4} class={`truncate ${TEXT_SIZE.caption} font-medium text-muted-foreground`} classList={{ 'shrink-0': present(extra()), shrink: !present(extra()) }}>{props.title}</Text>
          <If when={present(extra())}>
            <View class="shrink min-w-0 flex-row overflow-hidden">{extra() as JSX.Element}</View>
          </If>
          <If when={present(action())}>
            <View class="ml-auto shrink-0 flex-row items-center gap-2" onLayout={measureEdge}>{action() as JSX.Element}</View>
          </If>
        </View>
        <If when={props.hint}>{(hint) => <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{hint()}</Text>}</If>
      </View>
    </If>
  )
}
