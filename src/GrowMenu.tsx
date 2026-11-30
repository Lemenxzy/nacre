import { Overlay, Text, View, cleanup, context, createMotion, effect, signal, untracked, windowSize } from 'nsh'
import { FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { ScrollArea } from './ScrollArea'
import { FLOAT_CLASS, floatStyle } from './surface'
import { Collapsible } from 'nsh/base'
import type { JSX, PressEvent, ViewRef } from 'nsh'
import type { IconName } from './Icon'
import { Presence, SPRING, motionRecipe, EASE } from './motion'
import type { PresenceKind } from './Pill'
import { MENU_NOTE, MENU_ROW, MenuRowBody, hasMenuMark } from './menuRow'
import { bindMenuKeys, createMenuStops, focusOnPointer, markMenuStop } from './menuKeys'
import type { MenuStop, MenuStops } from './menuKeys'
import type { MenuEntryType } from './menu'
import type { Leave } from './motion'
import { TEXT_SIZE, TOUCH } from './textSize'

export { MenuMark } from './menuRow'

/** 文字前 16 宽的标识，四选一：`presence` 状态圆点（坐席状态项）、`icon` 图标、`swatch` 色点（主题色项，传颜色值）、`mark` 一两个字的字块（语言项） */
export type GrowMenuMark = { presence?: PresenceKind; icon?: IconName; swatch?: string; mark?: string }
/**
 * 与系统菜单项同形（`nsh/desktop` 的 `MenuItem` 可直接传）：`type: 'separator'` 是分隔线，带 `submenu` 的原地展开；
 * `destructive` 危险项红字，`shortcut` 行尾快捷键（同 DropdownMenu 的 MenuEntry）
 */
export type GrowMenuItem = GrowMenuMark & {
  /** 见 menu.ts MenuEntryType：组标题显式写 `heading` */
  type?: MenuEntryType
  label?: string
  disabled?: boolean
  checked?: boolean
  destructive?: boolean
  shortcut?: string
  /** 允许在同一菜单里连续勾选多条热线。 */
  keepOpen?: boolean
  onSelect?: () => void
  submenu?: readonly GrowMenuEntry[]
}
/** 条件项可写成 `cond && { … }`，假值跳过（与系统菜单一致） */
export type GrowMenuEntry = GrowMenuItem | null | undefined | false

export type GrowMenuProps = {
  open: boolean
  onClose: () => void
  items: readonly GrowMenuEntry[]
  /** 面板底部那一行：与触发行同一个位置、同一个内容，按下收起 */
  footer: JSX.Element
  /** 面板在窗口里的位置（左、下）与宽度：底边对齐触发行，向上长 */
  left: number
  bottom: number
  width: number
  testID?: string
  /** 收起后把键盘焦点交还的触发元素（WCAG 2.4.3：焦点回到触发点，与 DropdownMenu 一致） */
  returnFocus?: () => ViewRef | undefined
  /**
   * 打开后把焦点放到第一个可用行（显示当前行）：键盘（Enter / Space，`PressEvent.clickCount === 0`）打开时给 true，
   * 同 DropdownMenu；指针打开时不给，macOS 菜单不预先高亮（2026-11-27 组件交互复评：键盘打开后看不到当前行）
   */
  focusFirst?: boolean
}

/** 同一时间只展开一个子菜单（再点收起）：面板最高也只多出一组，矮窗口里不至于顶出去 */
type Accordion = { open: () => GrowMenuItem | null; toggle: (item: GrowMenuItem) => void }

/** 面板上缘离窗口顶至少这么多：让开标题条（48）里的红绿灯 */
const TOP_CLEARANCE = 52
/** 底行（触发行）48 + 它上面的分隔线 1 + 面板上下边框 2 */
const FOOTER_HEIGHT = 51

/** 行高 32、行区内缩 6（mx-1.5）；行的样式、标识与勾和 MenuContent 共用（menuRow.tsx） */
const ROW = `${MENU_ROW} mx-1.5`

const FooterStops = context<MenuStops | undefined>(undefined)

/** 收起行在所有可用菜单项之后，与 Tab 顺序一致。触发器在菜单外时只向调用方交出 ref。 */
function footerFocus(label: () => string, viewRef?: (node: ViewRef) => void) {
  const stops = FooterStops()
  let node: ViewRef | undefined
  const stop: MenuStop = { ref: () => node, reachable: () => !!node, label }
  if (stops) {
    stops.footer = stop
    cleanup(() => { if (stops.footer === stop) stops.footer = undefined })
  }
  return {
    ref: (view: ViewRef) => { node = view; viewRef?.(view) },
    onFocus: stops ? () => markMenuStop(stops, stop) : undefined,
    onMouseMove: stops ? () => focusOnPointer(stops, stop) : undefined,
    inMenu: !!stops,
  }
}

/** 焦点提示画在可点击区域内，和弹层的边框及分隔线留出间距。 */
function FooterFeedback(props: { testID?: string; account?: boolean; inMenu: boolean }) {
  return (
    <View testID={props.testID ? `${props.testID}-feedback` : undefined} accessibilityElementsHidden
      class={`absolute inset-y-1 ${props.account ? 'inset-x-1' : 'inset-x-1.5'} rounded-(--r-menu-item) border border-transparent group-focus:bg-menu-current group-active:bg-menu-current group-focus-visible:border-menu-indicator`}
      classList={{ 'group-hover:bg-menu-current': !props.inMenu }}
      style={{ pointerEvents: 'none' }} />
  )
}

function Row(props: { item: GrowMenuItem; onClose: () => void; stops: MenuStops; shown: () => boolean; accordion: Accordion; nested?: boolean }) {
  const expanded = () => props.accordion.open() === props.item
  let content: ViewRef | undefined
  let ref: ViewRef | undefined
  const submenu = () => props.item.submenu
  // 组标题（状态摘要、「主题色」）：小字、次要色、不响应、键盘跳过
  if (props.item.type === 'heading') {
    return <Text class={`${MENU_NOTE} mx-1.5 ${props.nested ? 'pl-6' : ''}`}>{props.item.label}</Text>
  }
  const stop: MenuStop = { ref: () => ref, reachable: () => props.shown() && props.item.disabled !== true, label: () => props.item.label ?? '' }
  props.stops.list.push(stop)
  cleanup(() => {
    const index = props.stops.list.indexOf(stop)
    if (index >= 0) props.stops.list.splice(index, 1)
  })
  const row = (
    <View
      // 菜单行语义同 MenuContent：有勾的是 menuitemcheckbox（才报勾选），其余 menuitem；子菜单行报展开
      role={!submenu() && props.item.checked !== undefined ? 'menuitemcheckbox' : 'menuitem'}
      ref={(view: ViewRef) => (ref = view)}
      onFocus={() => markMenuStop(props.stops, stop)}
      onMouseMove={() => focusOnPointer(props.stops, stop)}
      accessibilityLabel={props.item.label ?? ''}
      accessibilityState={submenu() ? { expanded: expanded() } : props.item.checked !== undefined ? { checked: props.item.checked, disabled: props.item.disabled === true } : { disabled: props.item.disabled === true }}
      disabled={props.item.disabled}
      onPress={() => {
        if (submenu()) {
          props.accordion.toggle(props.item)
          // 面板限高时展开的那组可能落在可视区外：等它排好版，滚到整组可见
          if (expanded()) content?.reveal({ vertical: 'nearest' })
          return
        }
        const keepOpen = props.item.keepOpen
        props.item.onSelect?.()
        if (!keepOpen) props.onClose()
      }}
      class={`${ROW} ${props.nested ? 'pl-6' : ''} ${POINTER}`}
    >
      <MenuRowBody item={props.item} markSlot={hasMenuMark(props.item)} expanded={submenu() ? expanded : undefined} />
    </View>
  )
  return (
    <If when={submenu()} else={row}>
      {(items) => (
        // 子菜单原地展开（面板跟着长高），不再弹第二层
        <Collapsible open={expanded()} reveal revealSpring={SPRING.crisp} content={<View ref={(view: ViewRef) => (content = view)} class="pb-1">{rows(items(), props.onClose, props.stops, () => props.shown() && expanded(), props.accordion, true)}</View>}>
          {row}
        </Collapsible>
      )}
    </If>
  )
}

function rows(items: readonly GrowMenuEntry[], onClose: () => void, stops: MenuStops, shown: () => boolean, accordion: Accordion, nested = false): JSX.Element {
  return items.filter((item): item is GrowMenuItem => Boolean(item)).map((item) => (item.type === 'separator' ? <View class="h-px my-1 mx-3 bg-border" /> : <Row item={item} onClose={onClose} stops={stops} shown={shown} accordion={accordion} nested={nested} />))
}

function Panel(props: GrowMenuProps & { leave: Leave }) {
  // 以最终大小直接出现、收起整块淡出，同其他菜单（popup.menu：不做进场，ADR 0020）。不再从触发行变宽高与圆角（ADR 0020：原地变形读成夸张）。
  // 退场只动透明度、不位移不缩放：底行与触发行同位同内容，一动就和底下的触发行错开叠影
  const timing = motionRecipe('popup.menu')
  const motion = createMotion()
  // ↑↓ / Home / End / 首字母在可点的行之间走（menuKeys.ts，与 MenuContent 共用）；菜单开着时这些键归菜单
  const stops = createMenuStops()
  const opened = signal<GrowMenuItem | null>(null)
  const accordion: Accordion = { open: opened, toggle: (item) => opened.update((current) => (current === item ? null : item)) }
  // 窗口矮、项多时面板不顶出窗口：项区限高、内部滚动，底行始终留在原位
  const maxHeight = () => Math.max(120, windowSize().height - props.bottom - TOP_CLEARANCE - FOOTER_HEIGHT)
  bindMenuKeys(stops, props.onClose)
  if (untracked(() => props.focusFirst === true)) {
    // 推到下一拍：浮层挂载当拍同步 focus 在真窗口里落空（FINDINGS 53）
    const first = setTimeout(() => stops.list.find((stop) => untracked(stop.reachable))?.ref()?.focus(), 0)
    cleanup(() => clearTimeout(first))
  }
  effect(() => {
    if (!props.leave.leaving()) return
    const exit = timing.exit
    if (exit.duration === 0) return props.leave.done()
    // 曲线读配方（popup.menu 的 exit = ease-exit），和其他菜单同一条，不另写 easeIn
    motion.play({ keyframes: { opacity: [1, 0] }, duration: exit.duration, easing: [...EASE[exit.easing]] as [number, number, number, number] }).then(props.leave.done, props.leave.done)
  })
  return (
    <Overlay onPressOutside={props.onClose} onCancel={props.onClose} class="absolute" style={{ left: props.left, bottom: props.bottom }}>
      <View
        testID={props.testID}
        role="menu"
        class={FLOAT_CLASS}
        style={[floatStyle(), motion.style, { width: props.width }]}
      >
        <View testID={props.testID ? `${props.testID}-content` : undefined}>
          <ScrollArea fade testID={props.testID ? `${props.testID}-scroll` : undefined} style={{ maxHeight: maxHeight() }}>
            <View class="py-1.5">{rows(props.items, props.onClose, stops, () => true, accordion)}</View>
          </ScrollArea>
          <View class="h-px bg-border" />
        </View>
        <FooterStops.Provider value={stops}>{props.footer}</FooterStops.Provider>
      </View>
    </Overlay>
  )
}

/**
 * 原地弹出的菜单：在触发行的位置向上弹出一块面板，底行与触发行同位同内容（看起来触发行没动）；直接出现、收起时整块淡出。
 * 用在侧栏底部的账号行这类「入口自己变成菜单」的地方；普通下拉、右键仍用系统菜单。
 */
export function GrowMenu(props: GrowMenuProps) {
  let wasOpen = untracked(() => props.open)
  effect(() => {
    const open = props.open
    if (wasOpen && !open) props.returnFocus?.()?.focus()
    wasOpen = open
  })
  const close = () => {
    props.onClose()
  }
  return (
    <Presence when={props.open}>
      {(_, leave) => <Panel open onClose={close} items={props.items} footer={props.footer} left={props.left} bottom={props.bottom} width={props.width} testID={props.testID} focusFirst={props.focusFirst} leave={leave} />}
    </Presence>
  )
}

export type GrowMenuFooterProps = {
  /** 行首：和触发行同一个头像 / 图标（28） */
  leading: JSX.Element
  title: string
  subtitle?: string
  /** 副行的语气：warning 是连接中断这类要注意的状态 */
  subtitleTone?: 'muted' | 'warning'
  /** 按下收起菜单 */
  onPress: () => void
  accessibilityLabel?: string
  testID?: string
}

/**
 * GrowMenu 的底行：与触发行同位、同内容（头像 + 名字 + 状态），48 高；按下收起。
 * ↑↓ 和 Tab 都可到达，End 直接定位；键盘聚焦时显示内描环。
 */
export function GrowMenuFooter(props: GrowMenuFooterProps) {
  const focus = footerFocus(() => props.accessibilityLabel ?? props.title)
  return (
    <View
      role="button"
      ref={focus.ref}
      onFocus={focus.onFocus}
      onMouseMove={focus.onMouseMove}
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel ?? props.title}
      onPress={() => props.onPress()}
      class={`group relative h-12 pl-2 pr-2 gap-2 flex-row items-center ${POINTER}`}
    >
      <FooterFeedback testID={props.testID} account inMenu={focus.inMenu} />
      {props.leading}
      <View class="flex-1 min-w-0 justify-center" style={{ pointerEvents: 'none' }}>
        <Text class={`truncate ${TEXT_SIZE.body} font-medium text-sidebar-foreground`}>{props.title}</Text>
        <If when={props.subtitle}>
          {(text) => (
            <Text class={`truncate ${TEXT_SIZE.small} tabular-nums`} classList={{ 'text-warning-text': props.subtitleTone === 'warning', 'text-muted-foreground': props.subtitleTone !== 'warning' }}>
              {text()}
            </Text>
          )}
        </If>
      </View>
    </View>
  )
}

export type GrowMenuTriggerProps = {
  label: string
  expanded?: boolean
  /** 菜单内的收起行，焦点提示左右各内缩 6pt、上下各 4pt。 */
  footer?: boolean
  /** 内容左内缩，触发行默认 4pt，菜单底行默认 14pt。原地展开时可传触发内容的实际偏移。 */
  inset?: number
  /** 28pt 紧凑入口或 36pt 侧栏行。 */
  size?: 'sm' | 'md'
  onPress: (event: PressEvent) => void
  viewRef?: (node: ViewRef) => void
  testID?: string
  /** 自定义状态点、文字、计时和箭头；不额外包 Text */
  children?: JSX.Element
}

/** 28pt 的自定义状态触发行；同一份内容可用于 GrowMenu 的 footer。 */
export function GrowMenuTrigger(props: GrowMenuTriggerProps) {
  const focus = footerFocus(() => props.label, (node) => props.viewRef?.(node))
  return <View role="button" testID={props.testID} ref={focus.ref} onFocus={focus.onFocus} onMouseMove={focus.onMouseMove}
    accessibilityLabel={props.label} accessibilityState={{ expanded: props.expanded }} onPress={(e) => props.onPress(e)}
    class={`group relative shrink min-w-0 ${TOUCH ? 'h-11' : props.size === 'md' ? 'h-9' : 'h-7'} flex-row items-center ${props.size === 'md' ? 'gap-2' : 'gap-1.5'} ${props.footer ? 'pr-3.5' : `pr-1 rounded-md hover:bg-hover-tint active:bg-selected-tint ${TRANSITION.color} ${FOCUS_RING}`} ${POINTER}`}
    style={{ paddingLeft: props.inset ?? (props.footer ? 14 : 4) }}>
    <If when={props.footer}><FooterFeedback testID={props.testID} inMenu={focus.inMenu} /></If>
    {props.children}
  </View>
}
