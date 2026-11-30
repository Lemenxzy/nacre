import { Text, View, cleanup, context, createMotion, effect, keymap, reduceMotion, signal, untracked, windowSize } from 'nsh'
import { Collapsible } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { Icon } from './Icon'
import { BadgeOverlay } from './Badge'
import { FOCUS_RING, SPRING, springTo, underlayFade, POINTER } from './motion'
import { GrowMenu, GrowMenuFooter, GrowMenuTrigger } from './GrowMenu'
import type { GrowMenuEntry } from './GrowMenu'
import type { ColorToken, IconName } from './Icon'
import { animateLayout } from './motion'
import { textTooltip } from './HelpTip'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'

export const SIDEBAR_WIDTH = 256
export const SIDEBAR_MIN_WIDTH = 200
export const SIDEBAR_MAX_WIDTH = 320
/** 收起宽：浮卡壳里红绿灯在通栏的标题条上，不占侧栏列，图标栏收成 48 */
export const SIDEBAR_COLLAPSED_WIDTH = 52
/** 拖到收起宽与最小宽的中点以下就收起、拖过它就展开（访达 / VS Code 拖小即收起） */
const COLLAPSE_AT = Math.round((SIDEBAR_COLLAPSED_WIDTH + SIDEBAR_MIN_WIDTH) / 2)
const DOUBLE_CLICK_MS = 400
/** 悬停多久才出现拖动线（VS Code sash hoverDelay 300）：指针路过边缘不闪 */
const HOVER_DELAY_MS = 120
const GRIP_HEIGHT = 52

export type SidebarProps = {
  collapsed: boolean
  /** 展开宽度，默认 256（reui SIDEBAR_WIDTH） */
  width?: number
  /** 给了就能拖右缘调宽（200–320），双击右缘回到 256；拖动中每步回调 */
  onResize?: (width: number) => void
  /** 拖到 140 以下收起、收起后往外拖过 140 展开；不给就只能调宽、不能拖收 */
  onCollapsedChange?: (collapsed: boolean) => void
  /** 拖动条的无障碍名（库不碰 i18n） */
  resizeLabel?: string
  /** 顶部一段（标题栏高）：访达式整列通顶，红绿灯与开合钮放这里；由调用方给，含窗口拖动 */
  header?: JSX.Element
  testID?: string
  children?: JSX.Element
}

/**
 * 侧栏：展开 256 / 收起成图标 48；开合由调用方在改状态前 animateLayout('spatial')（crisp 弹簧），拖动中不配所以跟手；不画底色，透出壳底的窗口材质。
 * 右缘可拖（照访达 / VS Code）：展开时 200–320；拖到 126 以下收起成图标栏，收起时往外拖过 126 展开并继续跟手；
 * 双击右缘回 256。悬停 300ms 才出现 2pt 主题色线（拖动中立即出现）。
 */
/**
 * 每个 Sidebar 实例的方向键分组：里面的 SidebarItem 没给 navGroup 时用它。原先默认都叫 'sidebar'，
 * 同一窗口里有两个侧栏时（画廊示例、将来的设置页）↓ 会从一个侧栏的末项跳进另一个侧栏（2026-11-27 组件交互复评）
 */
const SidebarNavGroup = context<string | undefined>(undefined)
let sidebarSeq = 0

export function Sidebar(props: SidebarProps) {
  const navGroup = `sidebar-${++sidebarSeq}`
  const dragging = signal(false)
  const hovered = signal(false)
  let hoverTimer: ReturnType<typeof setTimeout> | null = null
  let startX = 0
  let startWidth = SIDEBAR_WIDTH
  let lastRelease = 0
  let moved = false
  const expandedWidth = () => props.width ?? SIDEBAR_WIDTH
  const clamp = (w: number) => Math.round(Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, w)))
  const enter = () => {
    if (hoverTimer) clearTimeout(hoverTimer)
    hoverTimer = setTimeout(() => hovered.set(true), HOVER_DELAY_MS)
  }
  const leave = () => {
    if (hoverTimer) clearTimeout(hoverTimer)
    hoverTimer = null
    hovered.set(false)
  }
  cleanup(leave)
  const move = (pageX: number) => {
    const raw = startWidth + pageX - startX
    if (Math.abs(pageX - startX) < 2 && !moved) return
    moved = true
    const collapse = props.onCollapsedChange !== undefined && raw < COLLAPSE_AT
    if (collapse !== props.collapsed) {
      // 从展开拖到收起：宽度还原成这次拖动前的宽度，下次点按钮展开回到原宽（访达同样）
      if (collapse && startWidth > SIDEBAR_COLLAPSED_WIDTH) props.onResize?.(startWidth)
      // 拖过阈值：内容卡用弹簧吸到图标栏 / 弹回展开宽，之后继续跟手
      animateLayout('spatial')
      props.onCollapsedChange?.(collapse)
    }
    if (!collapse) {
      const next = clamp(raw)
      if (next !== expandedWidth()) props.onResize?.(next)
    }
  }
  return (
    <SidebarNavGroup.Provider value={navGroup}>
    <View testID={props.testID} class="relative h-full" style={{ width: props.collapsed ? SIDEBAR_COLLAPSED_WIDTH : expandedWidth() }}>
      {/* 内容层固定为展开宽，不随收起重排：收起时内容卡滑过来盖住它（卡在后、画在上），文字原地淡出 */}
      <View class="absolute left-0 top-0 bottom-0" style={{ width: expandedWidth() }}>
        {props.header}
        {/* 没有 header（应用里 header 是标题栏）时第一项不贴顶：上下留同样的 8 */}
        <View class="flex-1 min-h-0 px-2 pb-2 gap-2" classList={{ 'pt-2': !props.header }}>{props.children}</View>
      </View>
      <If when={props.onResize}>
        <View
          testID={props.testID ? `${props.testID}-resize` : undefined}
          accessibilityLabel={props.resizeLabel}
          // 命中带 8pt，落在侧栏右侧的留白里（内容卡左缘之外），与卡同高
          class="absolute top-0 bottom-2 right-0 w-2 items-end justify-center pr-0.5"
          onMouseEnter={enter}
          onMouseLeave={leave}
          style={{ cursor: 'col-resize' }}
          onStartShouldSetResponder={() => true}
          onResponderGrant={(e) => {
            startX = e.pageX
            startWidth = props.collapsed ? SIDEBAR_COLLAPSED_WIDTH : expandedWidth()
            moved = false
            dragging.set(true)
          }}
          onResponderMove={(e) => move(e.pageX)}
          onResponderRelease={() => {
            dragging.set(false)
            if (moved) return
            const now = Date.now()
            if (now - lastRelease < DOUBLE_CLICK_MS) {
              animateLayout('spatial')
              props.onResize?.(SIDEBAR_WIDTH)
              if (props.collapsed) props.onCollapsedChange?.(false)
            }
            lastRelease = now
          }}
          onResponderTerminate={() => dragging.set(false)}
        >
          {/* 悬停或拖动时出现 3×52（侧栏行高 32 × φ）的圆头抓手，点缀色，贴着内容卡左缘、固定在卡高的垂直正中；拖动中加深 */}
          <View
            // 非文本指示用 brand-strong（≥ 3:1，component-standard.md §4）；拖动中不再换色，靠指针跟手表达
            // scale-allow: 3pt 抓手线宽
            class={`w-[3px] rounded-full bg-brand-strong ${TRANSITION.fade}`}
            classList={{ 'opacity-100': hovered() || dragging(), 'opacity-0': !hovered() && !dragging() }}
            style={{ height: GRIP_HEIGHT, pointerEvents: 'none' }}
          />
        </View>
      </If>
    </View>
    </SidebarNavGroup.Provider>
  )
}

export type SidebarGroupProps = {
  title?: string
  /** 侧栏收成图标栏：不显示组标题，组内项照常显示 */
  collapsed?: boolean
  /** 组标题可点开合（网页版导航面板的分支） */
  collapsible?: boolean
  /** 受控开合；不给就用内部状态，默认展开 */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** 开合按钮的无障碍名与 tooltip，由调用方给文案（库不碰 i18n） */
  expandLabel?: string
  collapseLabel?: string
  testID?: string
  children?: JSX.Element
}

/** 一组侧栏项：组标题 12 medium；可折叠时标题是按钮，带 chevron 与 expanded 状态；侧栏收起时不显示组标题 */
export function SidebarGroup(props: SidebarGroupProps) {
  const inner = signal(props.defaultOpen ?? true)
  const isOpen = () => props.open ?? inner()
  const toggle = () => {
    const next = !isOpen()
    if (props.open === undefined) inner.set(next)
    props.onOpenChange?.(next)
  }
  const label = () => (isOpen() ? props.collapseLabel : props.expandLabel) ?? props.title ?? ''
  return (
    // 折叠走 Collapsible reveal（原生裁切高度的弹簧），原来是硬切
    <Collapsible
      testID={props.testID}
      class="gap-1"
      open={props.collapsed === true || !props.collapsible || isOpen()}
      reveal
      revealSpring={SPRING.crisp}
      // 两态同一个间距：收起 / 展开时图标纵向不动
      content={<View class="gap-1">{props.children}</View>}
    >
      {/* 组标题不随收起卸载：高度跟着同一个布局动画收到 0，文字先于变窄淡出、展开等宽度让出来再淡入（underlayFade）。
          原先收起那一刻直接卸载，下面的图标瞬间上跳 32；展开时在窄栏里瞬间出现、被裁成半截（2026-11-27 用户审查，component-standard §15 D8）。
          收起后对读屏隐藏、不进 Tab；gap-1 用负外边距抵掉，图标与原先收起时同一位置 */}
      <If when={props.title}>
        <View
          class="overflow-hidden"
          accessibilityElementsHidden={props.collapsed === true}
          style={{ height: props.collapsed ? 0 : TOUCH ? 44 : 32, marginBottom: props.collapsed ? -4 : 0, ...underlayFade(props.collapsed === true), pointerEvents: props.collapsed ? 'none' : 'auto' }}
        >
          <If
            when={props.collapsible}
            else={<Text class={`h-8 px-2 leading-8 ${TEXT_SIZE.small} font-medium text-muted-foreground`}>{props.title}</Text>}
          >
            <View
              role="button"
              testID={props.testID ? `${props.testID}-toggle` : undefined}
              accessibilityLabel={label()}
              accessibilityState={{ expanded: isOpen() }}
              tooltip={textTooltip(label())}
              focusable={props.collapsed === true ? false : undefined}
              onPress={toggle}
              class={`${TOUCH ? 'h-11' : 'h-8'} px-2 rounded-md flex-row items-center gap-1 ${TRANSITION.color} hover:bg-chrome-hover active:bg-chrome-press focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-sidebar-ring ${POINTER}`}
            >
              <Text class={`flex-1 truncate ${TEXT_SIZE.small} font-medium text-muted-foreground`}>{props.title}</Text>
              {/* 18 宽的槽 = 一位数角标的宽：chevron 与上下各行的计数角标落在同一条竖直中线上 */}
              <View class="w-4.5 items-center">
                <Icon name={isOpen() ? 'chevron-down' : 'chevron-right'} size={12} color="muted-foreground" />
              </View>
            </View>
          </If>
        </View>
      </If>
    </Collapsible>
  )
}

export type SidebarItemProps = {
  icon: IconName
  label: string
  active?: boolean
  /** 作为弹层触发器时的展开态 */
  expanded?: boolean
  collapsed?: boolean
  /** 右侧计数或在线点；收起时叠在图标右上角 */
  trailing?: JSX.Element
  /** sm / default / lg：桌面 28 / 36 / 48，手机 44 / 48 / 56 */
  size?: 'sm' | 'default' | 'lg'
  onPress?: () => void
  /**
   * ↑↓ 走到这一项时直接打开它（onPress），像 Finder 侧栏；不给时只移动焦点，回车才打开。
   * 打开要拉数据的导航（会话页、看板）别开：按住方向键扫过会连发请求
   */
  arrowActivates?: boolean
  /** 双栏浏览：焦点在这一项时按 →，进入它对应的正文；没给时不接管 → */
  onEnterContent?: () => void
  /**
   * 整组只算一个 Tab 停点：焦点在任一项上时 Tab 交给 next、Shift+Tab 交给 previous，不再逐项走完。
   * NSH 没有 tabIndex=-1（FINDINGS 76），各项仍可聚焦，这里在键盘层面做成 roving 的效果。
   */
  tabOut?: { next?: () => void; previous?: () => void }
  /** 方向键在哪一组项之间走（同一个侧栏的项给同一个名字），默认 `sidebar` */
  navGroup?: string
  /** 拿到这一项的按钮（焦点区域的入口：F6 进侧栏时落在当前页那一项） */
  buttonRef?: (node: ViewRef) => void
  testID?: string
}

type NavEntry = { ref: () => ViewRef | null; open?: () => void; activates: () => boolean }
/** 各组挂着的侧栏项：焦点落在某一项时 ↑↓ / Home / End 在同组之间走 */
const NAV = new Map<string, Set<NavEntry>>()

/**
 * 每组侧栏当前项的选中底：换当前项时，新的一项把选中底从上一项的位置滑过来（一个选中底在动，NSH Design Guides「One selection, sliding」）。
 * 选中底画在各项自己里面、跟着行一起滚；位置差用 measure() 的页面坐标量，已含滚动偏移。
 */
type SelectionLayer = { node: () => ViewRef | null; offset: () => Promise<number> }
const SELECTED = new Map<string, SelectionLayer>()

/**
 * 同组的项按屏幕上的竖直位置排序（折叠分组里、被搜索过滤掉的项已卸载，不在表里）。
 * 量一次就缓存：侧栏项的先后不随滚动、换页变；有项挂上或卸下（搜索、折叠分组）时作废重量。
 * 每按一次都重量 40 多项会卡（网页上 measure 是异步的）
 */
const ORDER = new Map<string, NavEntry[]>()
async function navOrder(group: string): Promise<NavEntry[]> {
  const cached = ORDER.get(group)
  if (cached) return cached
  const entries = [...(NAV.get(group) ?? [])]
  const measured = await Promise.all(entries.map(async (entry) => ({ entry, box: await entry.ref()?.measure() })))
  const order = measured
    .filter((m): m is { entry: NavEntry; box: NonNullable<typeof m.box> } => !!m.box && m.box.bounds.size.height > 0)
    .sort((a, b) => a.box.pagePosition.y - b.box.pagePosition.y)
    .map((m) => m.entry)
  ORDER.set(group, order)
  return order
}

/** 按住方向键扫过时，焦点立刻跟着走，打开（切页）等停下 120ms 后只做一次：每一步都重建整页会卡 */
const OPEN_SETTLE_MS = 120
const openTimers = new Map<string, ReturnType<typeof setTimeout>>()

async function navStep(group: string, from: NavEntry, pick: (index: number, count: number) => number): Promise<void> {
  const order = await navOrder(group)
  if (order.length === 0) return
  const next = order[Math.max(0, Math.min(order.length - 1, pick(order.indexOf(from), order.length)))]
  if (!next || next === from) return
  const ref = next.ref()
  ref?.focus()
  ref?.reveal({ vertical: 'nearest', animated: false })
  if (!next.activates()) return
  clearTimeout(openTimers.get(group))
  openTimers.set(
    group,
    setTimeout(() => {
      openTimers.delete(group)
      next.open?.()
    }, OPEN_SETTLE_MS),
  )
}

/**
 * 侧栏项：侧栏浮在窗口材质上，hover `chrome-hover`、当前项 `chrome-press`（tokens.md §1.5，偏离 reui 的 sidebar-accent 实底），
 * 当前项不改字重（component-standard.md §6，字重变化会让宽度跳动），图标与文字用 `brand-text-chrome`（tokens.md §1.3）；当前项不挂 hover（NSH hover 替换底色，会变浅）。收起后只剩 36 见方图标 + tooltip。
 * 行 36（比 reui 32 松一档，跟看板 φ 留白同一密度），图标 18、文字 13 与正文同号：导航不比内容大（layout.md §1）
 */
export function SidebarItem(props: SidebarItemProps) {
  const heights = TOUCH ? { sm: 'h-11', default: 'h-12', lg: 'h-14' } : { sm: 'h-7', default: 'h-9', lg: 'h-12' }
  const height = () => heights[props.size ?? 'default']
  const collapsedWidth = TOUCH ? 44 : 36
  /** 展开时量到的整行宽：收起后行收成 36，文字层按它保持原宽，原地淡出不重排 */
  const fullWidth = signal(0)
  // 键盘：焦点在这一项上时 ↑↓ 走到上 / 下一项（到头停住，不回绕），Home / End 到首尾；焦点离开侧栏就交还方向键
  let button: ViewRef | null = null
  const entry: NavEntry = { ref: () => button, open: () => props.onPress?.(), activates: () => props.arrowActivates === true }
  const sidebarGroup = SidebarNavGroup()
  const group = () => props.navGroup ?? sidebarGroup ?? 'sidebar'
  let registered = ''
  const register = () => {
    const name = group()
    if (registered === name) return
    NAV.get(registered)?.delete(entry)
    ORDER.delete(registered)
    registered = name
    if (!NAV.has(name)) NAV.set(name, new Set())
    NAV.get(name)!.add(entry)
    ORDER.delete(name)
  }
  register()
  let unbind: (() => void) | null = null
  const release = () => {
    unbind?.()
    unbind = null
  }
  cleanup(() => {
    release()
    NAV.get(registered)?.delete(entry)
    ORDER.delete(registered)
  })
  // 选中底：位移与显隐都走 motion。首次进入、减少动态效果时直接落位
  let layer: ViewRef | null = null
  const selection = createMotion({ initial: { translateY: 0, opacity: untracked(() => props.active === true) ? 1 : 0 } })
  const mine: SelectionLayer = { node: () => layer, offset: async () => (await selection.translateY.stop()).value }
  effect(() => {
    const active = props.active === true
    untracked(() => {
      const name = group()
      if (!active) {
        // 不删 SELECTED 里的自己：下一项变成当前时要从这里量起点（同一轮里本项往往先收到 active=false）
        selection.opacity.set(0)
        return
      }
      const previous = SELECTED.get(name)
      SELECTED.set(name, mine)
      if (!previous || previous === mine || reduceMotion()) {
        selection.translateY.set(0)
        selection.opacity.set(1)
        return
      }
      // 先藏着量位置（量完才显示，避免先在终点闪一帧），再从上一项当前所在处滑过来
      selection.opacity.set(0)
      void (async () => {
        const [from, to, carried] = await Promise.all([previous.node()?.measure(), layer?.measure(), previous.offset()])
        if (SELECTED.get(name) !== mine) return
        const start = from && to ? from.pagePosition.y + carried - to.pagePosition.y : 0
        selection.translateY.set(Math.abs(start) < 2000 ? start : 0)
        selection.opacity.set(1)
        springTo(selection.translateY, 0, 'crisp')
      })()
    })
  })
  cleanup(() => { if (SELECTED.get(untracked(group)) === mine) SELECTED.delete(untracked(group)) })
  const bindArrows = () => {
    release()
    const go = (pick: (index: number, count: number) => number) => () => void navStep(group(), entry, pick)
    unbind = keymap.bind({
      up: go((i) => i - 1), down: go((i) => i + 1), home: go(() => 0), end: go((_, n) => n - 1),
      ...(props.tabOut?.next ? { tab: () => props.tabOut?.next?.() } : {}),
      ...(props.tabOut?.previous ? { 'shift+tab': () => props.tabOut?.previous?.() } : {}),
      ...(props.onEnterContent ? { right: () => {
        clearTimeout(openTimers.get(group()))
        openTimers.delete(group())
        props.onEnterContent?.()
      } } : {}),
    })
  }
  return (
    // 收起时行和按钮一起收成 36 见方（图标 x 不动，中心 26 = 图标栏 52 的正中）：行是弹层触发器时，弹层才贴着图标而不是贴着展开宽的右缘。
    // 文字层留在原地淡出、由滑过来的内容卡盖住
    <View
      class={`${height()} relative`}
      classList={{ [TOUCH ? 'w-11' : 'w-9']: props.collapsed === true }}
      onLayout={(e) => {
        if (!props.collapsed) fullWidth.set(e.bounds.size.width)
      }}
    >
      {/* 选中底（滑动的那一层）在按钮下面，宽高跟按钮一致 */}
      <View
        ref={(node) => (layer = node)}
        class="absolute left-0 top-0 bottom-0 rounded-md bg-chrome-press"
        classList={{ [TOUCH ? 'w-11' : 'w-9']: props.collapsed === true, 'right-0': props.collapsed !== true }}
        style={{ pointerEvents: 'none', ...selection.style }}
      />
      <View
        role="button"
        testID={props.testID}
        accessibilityLabel={props.label}
        // 当前页用 aria-current（role=button 不支持 aria-selected）
        accessibilityState={{ current: props.active === true ? 'page' : undefined, expanded: props.expanded }}
        tooltip={textTooltip(props.collapsed ? props.label : undefined)}
        ref={(node) => {
          button = node
          props.buttonRef?.(node)
        }}
        onFocus={bindArrows}
        onBlur={release}
        // 作为 Popover 触发器时不给 onPress：按钮自己接了按下，外层触发器就收不到。
        // 点了之后把焦点留在这一项上：接着按 ↑↓ 就能在侧栏里走
        onPress={
          props.onPress
            ? () => {
                props.onPress?.()
                button?.focus()
              }
            : undefined
        }
        // 选中底在下面那层滑动（见 SELECTED），按钮自身只给悬停与按下
        // scale-allow: 18 图标在 36 见方行里居中的左内缩 (36 − 18) / 2
        class={`h-full ${TOUCH ? 'pl-3' : 'pl-[9px]'} pr-2 rounded-md flex-row items-center focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-sidebar-ring ${POINTER}`}
        // 按下只换底色 chrome-press，收起、展开都不缩放（导航行，motion.tsx PRESS）
        classList={{
          'hover:bg-chrome-hover active:bg-chrome-press': props.active !== true,
          [TOUCH ? 'w-11' : 'w-9']: props.collapsed === true,
          'w-full': props.collapsed !== true,
        }}
      >
        <View>
          <Icon name={props.icon} size={18} color={props.active ? 'brand-text-chrome' : 'muted-foreground'} />
          <If when={props.collapsed && props.trailing}>
            {/* 角标压在图标右上角：右缘与 36 见方的行右缘对齐（图标外 9，离内容卡 8），上缘与行顶对齐，整个落在选中底色之内；
                计数经 BadgeOverlay 缩成 14 高的叠角档，只压住图标右上角约 5pt（18 高时盖住大半个图标、顶出选中底色，2026-11-27 用户审查）。
                位数多了向左长，不会被滑过来的内容卡盖住。给够宽度，否则「99+」被挤成竖排。scale-allow: 角标偏移与图标外 9 的内缩相等 */}
            <View class="absolute -top-[9px] -right-[9px] w-10 flex-row justify-end" style={{ pointerEvents: 'none' }}>
              <BadgeOverlay.Provider value={true}>{props.trailing}</BadgeOverlay.Provider>
            </View>
          </If>
        </View>
      </View>
      <View
        testID={props.testID ? `${props.testID}-label` : undefined}
        class={`absolute ${TOUCH ? 'left-11' : 'left-9'} top-0 bottom-0 pr-2 flex-row items-center gap-2`}
        classList={{ 'right-0': props.collapsed !== true }}
        style={{ ...underlayFade(props.collapsed === true), pointerEvents: 'none', width: props.collapsed && fullWidth() > collapsedWidth ? fullWidth() - collapsedWidth : undefined }}
      >
        <Text class={`flex-1 truncate ${TEXT_SIZE.body}`} classList={{ 'text-brand-text-chrome': props.active === true, 'text-sidebar-foreground': props.active !== true }}>
          {props.label}
        </Text>
        <If when={!props.collapsed}>{props.trailing}</If>
      </View>
    </View>
  )
}

/** 账号菜单的最小宽度：侧栏收起或拖得很窄时也放得下状态摘要一行 */
export const SIDEBAR_ACCOUNT_MENU_MIN_WIDTH = 240

export type SidebarAccountProps = {
  /** 28 的头像（含状态点）；`inMenu` 为真时画在菜单底行，状态点不要再挂 testID（同一时刻会有两份） */
  avatar: (inMenu: boolean) => JSX.Element
  name: string
  /** 名字下一行：状态 · 时长，或连接中断的提示 */
  status: string
  statusTone?: 'muted' | 'warning'
  collapsed: boolean
  /** 侧栏展开宽：展开时账号菜单与侧栏同宽 */
  width: number
  /** 账号菜单开着 */
  open: boolean
  onPress: () => void
  onClose: () => void
  items: readonly GrowMenuEntry[]
  /** 读屏名（「账号操作」），触发行与菜单底行共用 */
  accessibilityLabel: string
  /** 收起成 36 圆钮时的悬停提示；展开时不显示（名字就在旁边） */
  tooltip?: string
  testID?: string
  menuTestID?: string
  /** 菜单底行 */
  closeTestID?: string
  /** 状态那一行文字 */
  statusTestID?: string
}

/**
 * 侧栏底部的账号入口：收起时是 36 圆头像钮，展开时是 48 高的整行（头像 + 名字 + 状态）；按下只换底色、不缩放。
 * 行高两态都是 48，头像中心不动（x 26，与侧栏图标同一条竖线）：按钮从整行收成 36 圆，名字与状态原地淡出。
 * 按下从这一行原地向上长出账号菜单（GrowMenu），面板的底行压在触发行正上方；收起后焦点交还给触发钮。
 * 面板左侧略宽于触发器，给底行焦点留空间，头像中心仍在 x 26。
 */
export function SidebarAccount(props: SidebarAccountProps) {
  let trigger: ViewRef | undefined
  /** 这次是键盘（Enter / Space）打开的：菜单打开后焦点落到第一行 */
  const byKeyboard = signal(false)
  const warning = () => props.statusTone === 'warning'
  return (
    <View class="h-12 justify-center">
      <View
        role="button"
        testID={props.testID}
        ref={(node) => (trigger = node)}
        accessibilityLabel={props.accessibilityLabel}
        accessibilityState={{ expanded: props.open }}
        tooltip={textTooltip(props.collapsed ? props.tooltip : undefined)}
        onPress={(e) => {
          byKeyboard.set(e.clickCount === 0)
          props.onPress()
        }}
        class={`flex-row items-center pl-1 ${TRANSITION.state} hover:bg-chrome-hover active:bg-chrome-press ${FOCUS_RING} ${POINTER}`}
        classList={{
          // 弹出账号菜单的触发器：按下只换底色，收起成圆钮也不缩放（motion.tsx PRESS）
          [TOUCH ? 'w-11 h-11 rounded-full justify-center' : 'w-9 h-9 rounded-full']: props.collapsed,
          'w-full h-12 rounded-md': !props.collapsed,
        }}
      >
        {props.avatar(false)}
      </View>
      <View
        class="absolute left-10 right-0 top-0 bottom-0 pr-2 justify-center"
        style={{ ...underlayFade(props.collapsed), pointerEvents: 'none' }}
      >
        <Text class={`truncate ${TEXT_SIZE.body} font-medium text-sidebar-foreground`}>{props.name}</Text>
        <Text testID={props.statusTestID} class={`truncate ${TEXT_SIZE.small} tabular-nums`} classList={{ 'text-warning-text': warning(), 'text-muted-foreground': !warning() }}>
          {props.status}
        </Text>
      </View>
      {/* 底行内容比触发器多 4pt 内缩，面板左沿等量外扩，右沿与头像坐标保持对齐 */}
      <GrowMenu
        testID={props.menuTestID}
        returnFocus={() => trigger}
        focusFirst={byKeyboard()}
        open={props.open}
        onClose={() => props.onClose()}
        items={props.items}
        left={3}
        bottom={7}
        width={(props.collapsed ? SIDEBAR_ACCOUNT_MENU_MIN_WIDTH : Math.max(props.width - 16, SIDEBAR_ACCOUNT_MENU_MIN_WIDTH)) + 6}
        footer={
          <GrowMenuFooter
            testID={props.closeTestID}
            accessibilityLabel={props.accessibilityLabel}
            leading={props.avatar(true)}
            title={props.name}
            subtitle={props.status}
            subtitleTone={props.statusTone}
            onPress={() => {
              props.onClose()
              trigger?.focus()
            }}
          />
        }
      />
    </View>
  )
}

type CompactStatusProps = {
  label: string
  icon: IconName
  expanded: boolean
  /** 接通时图标用成功色，振铃时同时淡染背景。inverse 适用于强调入口。 */
  tone?: 'default' | 'inverse' | 'connected' | 'ringing'
  overlay?: JSX.Element
  viewRef?: (node: ViewRef) => void
  testID?: string
}

/** 收起侧栏的 36pt 状态入口，图标左内缩 9pt；交由 Popover 控制开合。 */
function CompactStatusEntry(props: CompactStatusProps) {
  const neutralSurface = () => props.tone !== 'inverse' && props.tone !== 'ringing'
  return <View role="button" testID={props.testID} ref={(node) => props.viewRef?.(node)} accessibilityLabel={props.label}
    accessibilityState={{ expanded: props.expanded }} tooltip={textTooltip(props.expanded ? undefined : props.label)}
    // scale-allow: 18 图标在 36 见方行里居中的左内缩
    class={`${TOUCH ? 'w-11 h-11 justify-center' : 'w-9 h-9 pl-[9px] pr-2'} rounded-md flex-row items-center ${TRANSITION.color} focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-sidebar-ring ${POINTER}`}
    classList={{ 'bg-primary': props.tone === 'inverse', 'bg-success/15': props.tone === 'ringing', 'hover:bg-chrome-hover active:bg-chrome-press': neutralSurface() && !props.expanded, 'bg-chrome-press': neutralSurface() && props.expanded }}>
    <Icon name={props.icon} size={18} color={props.tone === 'inverse' ? 'primary-foreground' : props.tone === 'connected' || props.tone === 'ringing' ? 'success-text' : props.expanded ? 'brand-text-chrome' : 'muted-foreground'} />
    <View class="absolute right-0 bottom-0" style={{ pointerEvents: 'none' }}>{props.overlay}</View>
  </View>
}

export type SidebarStatusEntryMenu = {
  open: boolean
  onClose: () => void
  items: readonly GrowMenuEntry[]
  testID?: string
  /** 菜单底行（与入口同位同内容，按下收起） */
  closeTestID?: string
}

type PhoneRowProps = {
  /** 读屏名，带上当前状态（「电话 · 香港热线 · 在线」）；收起时也是悬停提示 */
  label: string
  /** 展开时行里的可见标题（「电话」） */
  title: string
  icon: IconName
  /** 侧栏收成图标栏：只剩 36 见方的图标 + 状态点 */
  collapsed: boolean
  /** 它打开的浮层开着（菜单以外的浮层，如收起时的通话条）；菜单开合由 `menu.open` 报 */
  expanded?: boolean
  /** 行尾状态（展开时显示、不可点）：状态文字、计时。`inMenu` 为真时画在菜单底行，不要再挂 testID */
  trailing?: (inMenu: boolean) => JSX.Element
  /** 行尾常驻操作（IconButton xs）：在按钮之外，不嵌套可点控件；只在展开时显示，菜单开着时被面板盖住 */
  action?: JSX.Element
  /** 收起时代替图标的内容（通话计时），居中放在 36 见方里 */
  leading?: JSX.Element
  /** 图标右下角的状态点（同头像状态点，PresenceDot ring）。`inMenu` 为真时画在菜单底行 */
  overlay?: (inMenu: boolean) => JSX.Element
  onPress?: () => void
  viewRef?: (node: ViewRef) => void
  /** 按下原地长出的菜单（GrowMenu，同 SidebarAccount）：底行压在这一行上，同位同内容 */
  menu?: SidebarStatusEntryMenu
  testID?: string
}

/** 状态行的图标位：18 图标，状态点压在右下角（同头像状态点） */
function StatusGlyph(props: { icon: IconName; color: ColorToken; overlay?: JSX.Element }) {
  return (
    <View class="w-4.5 h-4.5">
      <Icon name={props.icon} size={18} color={props.color} />
      <View class="absolute -right-1 -bottom-1" style={{ pointerEvents: 'none' }}>{props.overlay}</View>
    </View>
  )
}

/**
 * 侧栏里的状态入口（电话）：外观同 SidebarItem——展开时 36 高一行（图标 + 标题 + 行尾状态，行尾可再挂一个常驻操作），
 * 收起时 36 见方图标、右下角叠状态点。给了 `menu` 就像 SidebarAccount 一样按下从这一行原地长出 GrowMenu，
 * 面板的底行压在这一行上（边框 1，所以左、下各退 1）；不给 `menu` 时由 `onPress` 或外面的 Popover 管开合。
 */
function PhoneRow(props: PhoneRowProps) {
  let button: ViewRef | undefined
  const cellWidth = TOUCH ? 44 : 36
  const glyphInset = TOUCH ? 13 : 9
  const fullWidth = signal(0)
  const actionWidth = signal(0)
  const open = () => props.menu?.open === true || props.expanded === true
  const place = signal({ left: 0, bottom: 0, width: 0 })
  const placed = signal(false)
  /** 这次是键盘（Enter / Space）打开的：菜单打开后焦点落到第一行 */
  const menuByKeyboard = signal(false)
  const menuVisible = () => props.menu?.open === true && placed()
  effect(() => {
    if (props.menu?.open !== true) return placed.set(false)
    const collapsed = props.collapsed
    untracked(() =>
      button?.measure().then((frame) => {
        if (!frame) return
        const width = collapsed ? SIDEBAR_ACCOUNT_MENU_MIN_WIDTH : Math.max(frame.bounds.size.width, SIDEBAR_ACCOUNT_MENU_MIN_WIDTH)
        place.set({
          left: frame.pagePosition.x - 1,
          bottom: windowSize().height - frame.pagePosition.y - frame.bounds.size.height - 1,
          width: width + 2,
        })
        placed.set(true)
      }, () => {}),
    )
  })
  const iconColor = (): ColorToken => (open() ? 'brand-text-chrome' : 'muted-foreground')
  return (
    <View
      class={TOUCH ? 'h-11 relative' : 'h-9 relative'}
      classList={{ [TOUCH ? 'w-11' : 'w-9']: props.collapsed }}
      onLayout={(e) => {
        if (!props.collapsed) fullWidth.set(e.bounds.size.width)
      }}
    >
      <View
        role="button"
        testID={props.testID}
        ref={(node) => {
          button = node
          props.viewRef?.(node)
        }}
        accessibilityLabel={props.label}
        accessibilityState={{ expanded: open() }}
        tooltip={textTooltip(props.collapsed && !open() ? props.label : undefined)}
        onPress={props.onPress ? (e) => {
          menuByKeyboard.set(e.clickCount === 0)
          props.onPress?.()
        } : undefined}
        class={`h-full rounded-md flex-row items-center ${TRANSITION.color} focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-sidebar-ring ${POINTER}`}
        classList={{
          // 面板和入口的圆角不同，菜单定位后隐藏原入口，原几何仍供归焦与定位。
          invisible: menuVisible(),
          [TOUCH ? 'w-11' : 'w-9']: props.collapsed,
          'w-full': !props.collapsed,
          // scale-allow: 18 图标在行里居中的左内缩：桌面 (36 − 18) / 2，手机 (44 − 18) / 2
          [TOUCH ? 'pl-[13px] pr-2' : 'pl-[9px] pr-2']: !(props.collapsed && props.leading),
          'justify-center': props.collapsed && props.leading !== undefined,
          'bg-chrome-press': open(),
          'hover:bg-chrome-hover active:bg-chrome-press': !open(),
        }}
      >
        <If when={props.collapsed && props.leading} else={<StatusGlyph icon={props.icon} color={iconColor()} overlay={props.overlay?.(false)} />}>
          {props.leading}
        </If>
      </View>
      <View
        class={`absolute ${TOUCH ? 'left-11' : 'left-9'} top-0 bottom-0 pr-2 flex-row items-center gap-2`}
        classList={{ 'right-0': !props.collapsed, invisible: menuVisible() }}
        style={{ ...underlayFade(props.collapsed), pointerEvents: 'none', width: props.collapsed && fullWidth() > cellWidth ? fullWidth() - cellWidth : undefined }}
      >
        <Text class={`shrink-0 ${TEXT_SIZE.body} text-sidebar-foreground`}>{props.title}</Text>
        <View class="flex-1 min-w-0 flex-row items-center justify-end">{props.trailing?.(false)}</View>
        {/* 行尾操作真占了宽才让位：没有渲染内容时 0 宽的占位也会吃掉一个 gap，行尾文字就对不齐 */}
        <If when={props.action && actionWidth() > 0}>
          <View style={{ width: actionWidth() }} />
        </If>
      </View>
      <If when={props.action && !props.collapsed && !menuVisible()}>
        <View class="absolute right-1.5 top-0 bottom-0 justify-center" onLayout={(e) => actionWidth.set(e.bounds.size.width)}>
          {props.action}
        </View>
      </If>
      <If when={props.menu !== undefined}>
        <GrowMenu
          testID={props.menu?.testID}
          returnFocus={() => button}
          focusFirst={menuByKeyboard()}
          open={menuVisible()}
          onClose={() => props.menu?.onClose()}
          items={props.menu?.items ?? []}
          left={place().left}
          bottom={place().bottom}
          width={place().width}
          footer={
            <GrowMenuTrigger
              testID={props.menu?.closeTestID}
              label={props.label}
              expanded
              footer
              size="md"
              inset={glyphInset}
              onPress={() => props.menu?.onClose()}
            >
              <StatusGlyph icon={props.icon} color="brand-text-chrome" overlay={props.overlay?.(true)} />
              {/* scale-allow: 状态图标与文字的 1pt 光学校正 */}
              <View class="flex-1 min-w-0 pl-[1px] flex-row items-center gap-2" style={{ pointerEvents: 'none' }}>
                <Text class={`shrink-0 ${TEXT_SIZE.body} text-sidebar-foreground`}>{props.title}</Text>
                <View class="flex-1 min-w-0 flex-row items-center justify-end">{props.trailing?.(true)}</View>
              </View>
            </GrowMenuTrigger>
          }
        />
      </If>
    </View>
  )
}

export type SidebarStatusEntryProps = CompactStatusProps | PhoneRowProps

export function SidebarStatusEntry(props: SidebarStatusEntryProps) {
  if ('collapsed' in props) return PhoneRow(props)
  return CompactStatusEntry(props)
}
