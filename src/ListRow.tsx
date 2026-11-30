import { Text, View, signal } from 'nsh'
import type { ContextMenuEvent, JSX, ViewRef } from 'nsh'
import { FOCUS_RING_INSET, POINTER } from './motion'
import { estimateTextWidth, textTooltip } from './HelpTip'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'

export type ListRowProps = {
  /** 标题模式：单行标题（与 content 二选一） */
  title?: string
  /** 第二行（分组、说明）。默认双行桌面 52、手机至少 64，单行桌面 36、手机至少 48 */
  subtitle?: string
  /** 复合模式：任意内容（多行标题 + 摘要 + 标签），替代 title / subtitle；字色字号由内容自己定，底色、焦点环、按下态仍由行管 */
  content?: JSX.Element
  /** 头像、状态点、图标。标题模式按整行垂直居中；复合模式（content）贴顶，和首行对齐 */
  leading?: JSX.Element
  /** 勾选、计数、状态：固定宽的 lane，不随内容挤动文字；在主点击区之内 */
  trailing?: JSX.Element
  trailingWidth?: number
  /**
   * 独立操作（编辑、删除、排序）：一般是 `IconButton`。渲染在主点击区之外、同一行的右端，按下不触发行的 onPress，
   * 各自是 Tab 停靠点；默认悬停或行内有焦点时才显现（revealActions）。主点击区给它让出宽度，文字不钻到按钮底下
   */
  actions?: JSX.Element
  /** 桌面端操作何时显现：hover（默认，悬停或行内有焦点时）/ always（常显）；手机常显 */
  revealActions?: 'hover' | 'always'
  /** md 默认，标题模式桌面单行 36 / 双行 52，手机至少 48 / 64。sm 紧凑行桌面 32、手机 44 */
  size?: 'md' | 'sm'
  /** 固定行高（虚拟列表要等高的行，如会话列表 64）：不再按内容撑高、不加上下内边距，内容与 leading 垂直居中；size="sm" 时不生效 */
  height?: number
  /** 持久选中（多选、当前打开的项）：selection 底，读屏念「已选中」 */
  selected?: boolean
  /** 临时高亮（业务定位、键盘在建议列表里移到的当前项）：读屏念「当前项」；样子看 currentTone */
  current?: boolean
  /**
   * current 的样子。subtle（默认）：highlight 淡底，只做业务定位，和 selected 同时给时按 selected 画。
   * strong：menu-current 淡品牌底（不加内环，同菜单当前行），行是建议列表里唯一的键盘当前项指示时用（行不拿焦点、没有焦点环可依靠）；
   * 不被 selected 盖住，标题与副文案换 menu-current-foreground，复合模式（content）里的文字与图标由调用方按 current 换成 menu-current-foreground
   */
  currentTone?: 'subtle' | 'strong'
  disabled?: boolean
  /** 没有 onPress 也要进 Tab 序列时给 true；给了 onPress 默认就是停靠点 */
  focusable?: boolean
  /** button（默认，有 onPress 时）/ link（打开外部页面） */
  role?: 'button' | 'link'
  onPress?: () => void
  /** 右键 / Shift+F10：在 e.pagePosition 弹菜单；落在 actions 上的右键不会到这里 */
  onContextMenu?: (e: ContextMenuEvent) => void
  /** 悬停进出整行（含 actions）：content 里只在悬停时显现的次要控件用它；行尾独立操作直接放 actions */
  onHoverChange?: (hovered: boolean) => void
  /** 主点击区拿到 / 失去键盘焦点 */
  onFocus?: () => void
  onBlur?: () => void
  /** 主点击区的 ref（滚到可见、程序聚焦） */
  viewRef?: (node: ViewRef) => void
  /** 悬停提示（复合模式用；标题模式自动给标题提示） */
  tooltip?: string
  /** 读屏名；不给时读屏念行内文字 */
  accessibilityLabel?: string
  /** 给主点击区（按下、读屏、焦点都在它上面） */
  testID?: string
}

/**
 * 列表容器：内缩 6、行与行间隔 2——行的选中 / 悬停底不贴容器边，相邻两行选中也分得开（和菜单同规：外圆角 14 − 6 = 行圆角 8）。
 * ListRow 一律放在它里面，不自己写 p-1 / mx-1。
 */
export function ListBox(props: { class?: string; testID?: string; children?: JSX.Element }) {
  return (
    <View testID={props.testID} class={`p-1.5 gap-0.5 ${props.class ?? ''}`}>
      {props.children}
    </View>
  )
}

/**
 * 列表行（选人、下拉、弹层列表、通知、搜索结果、管理列表）：标题模式上下 8，单行 36，两行 52（行间 2）；标题与副文案各自单行省略，标题悬停看全文。
 * 复合模式（content）放任意内容，leading 贴顶。actions 是行尾独立操作，压在行右端、不在主点击区里。
 * 底色由行管：悬停 hover-tint、按下 selected-tint、选中 selection、当前项 highlight（currentTone="strong" 时 menu-current 淡品牌底），不接受外部颜色；
 * 焦点用内描；按下只加深底色、不缩放（同菜单行，component-standard.md §3、ADR 0020）
 */
export function ListRow(props: ListRowProps) {
  const compound = () => props.content !== undefined
  const twoLine = () => !compound() && !!props.subtitle
  const sm = () => props.size === 'sm'
  const fixed = () => props.height !== undefined && !sm()
  const pressable = () => !!props.onPress
  const interactive = () => pressable() || props.actions !== undefined || props.onContextMenu !== undefined
  /** 量到的操作宽：主点击区右内边距给它让位 */
  const actionsWidth = signal(0)
  /** 行内（主点击区或某个操作）有键盘焦点：悬停才显现的操作这时也要显现 */
  const focusWithin = signal(false)
  const hideActions = () => !TOUCH && props.revealActions !== 'always' && !focusWithin()
  const padRight = () => (props.actions !== undefined ? actionsWidth() + 8 : undefined)
  const strong = () => props.current === true && props.currentTone === 'strong'
  /** 标题栏实际宽：标题放不下（会被截断）才挂全文提示，没截断的行悬停不弹和标题一样的提示（component-standard §6） */
  const titleWidth = signal(0)
  const titleTip = () => {
    const title = props.title
    if (!title) return undefined
    const width = titleWidth()
    return width > 0 && estimateTextWidth(title, TOUCH ? 16 : 13) * 1.1 <= width ? undefined : textTooltip(title)
  }
  return (
    <View
      class={`group relative rounded-(--r-menu-item) ${TRANSITION.color}`}
      classList={{
        'bg-menu-current': strong(),
        'bg-selection': props.selected === true && !strong(),
        'bg-highlight': props.selected !== true && props.current === true && !strong(),
        'hover:bg-hover-tint': props.selected !== true && props.current !== true && interactive() && props.disabled !== true,
        'opacity-40': props.disabled === true,
      }}
      onFocusIn={() => focusWithin.set(true)}
      onFocusOut={() => focusWithin.set(false)}
      onMouseEnter={props.onHoverChange ? () => props.onHoverChange?.(true) : undefined}
      onMouseLeave={props.onHoverChange ? () => props.onHoverChange?.(false) : undefined}
    >
      <View
        ref={(node) => props.viewRef?.(node)}
        role={pressable() ? (props.role ?? 'button') : undefined}
        focusable={props.focusable}
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel}
        accessibilityState={{ selected: props.selected === true, current: props.current === true, disabled: props.disabled === true }}
        tooltip={compound() ? textTooltip(props.tooltip) : undefined}
        disabled={props.disabled}
        onPress={pressable() ? () => props.onPress?.() : undefined}
        onContextMenu={props.onContextMenu ? (e) => props.onContextMenu?.(e) : undefined}
        onFocus={props.onFocus ? () => props.onFocus?.() : undefined}
        onBlur={props.onBlur ? () => props.onBlur?.() : undefined}
        class={`flex-row rounded-(--r-menu-item) ${TRANSITION.color} ${FOCUS_RING_INSET} ${pressable() ? POINTER : ''}`}
        classList={{
          'items-center': !compound() || sm() || fixed(),
          'items-start': compound() && !sm() && !fixed(),
          'gap-2.5': !sm(),
          'gap-2': sm(),
          'min-h-12': TOUCH && !sm() && !fixed() && !twoLine(),
          'min-h-16': TOUCH && !sm() && !fixed() && twoLine(),
          'px-2.5 py-2': !compound() && !sm() && !fixed(),
          'px-2.5': !compound() && fixed(),
          'px-2 py-2.5': compound() && !sm() && !fixed(),
          'px-2': compound() && fixed(),
          'h-(--control-h-md) px-2': !TOUCH && sm(),
          'h-11 px-2': TOUCH && sm(),
          'min-h-11': TOUCH && interactive() && !fixed(),
          'active:bg-selected-tint': pressable() && props.selected !== true,
        }}
        style={{ paddingRight: padRight(), height: fixed() ? props.height : undefined }}
      >
        <If when={props.leading}>
          <View class="shrink-0 items-center justify-center">
            {props.leading}
          </View>
        </If>
        <If
          when={compound()}
          else={
            <View class="flex-1 min-w-0 gap-0.5" onLayout={(e) => titleWidth.set(e.bounds.size.width)}>
              <Text class={`truncate ${TEXT_SIZE.body}`} tooltip={titleTip()} classList={{ 'leading-5': !TOUCH && !twoLine(), 'leading-[18px]': !TOUCH && twoLine(), 'text-popover-foreground': !strong(), 'text-menu-current-foreground': strong() }}>
                {props.title ?? ''}
              </Text>
              <If when={props.subtitle}>
                {(text) => <Text class={`truncate ${TOUCH ? TEXT_SIZE.small : `${TEXT_SIZE.caption} leading-4`}`} classList={{
                  'text-muted-foreground': !strong() && !props.selected && !props.current,
                  'text-text-secondary': !strong() && (props.selected === true || props.current === true),
                  'text-menu-current-foreground': strong(),
                }}>{text()}</Text>}
              </If>
            </View>
          }
        >
          <View class="flex-1 min-w-0">{props.content}</View>
        </If>
        <If when={props.trailing}>
          <View class="shrink-0 flex-row items-center justify-end" style={{ width: props.trailingWidth ?? 16 }}>
            {props.trailing}
          </View>
        </If>
      </View>
      <If when={props.actions}>
        <View
          class={`absolute top-0 bottom-0 right-1 flex-row items-center gap-1 ${TRANSITION.color}`}
          classList={{ 'opacity-0 group-hover:opacity-100': hideActions() }}
          onLayout={(e) => actionsWidth.set(e.bounds.size.width)}
        >
          {props.actions}
        </View>
      </If>
    </View>
  )
}

export type ListActionRowProps = {
  title: string
  onPress: () => void
  /** 行尾的独立操作（删除、移除）：一般是 `IconButton size="xs"`；和行本体并排，不套在行按钮里 */
  action: JSX.Element
  /** sm 28、12pt（浮层里的紧凑列表，默认）；md 36、13pt（同 ListRow 单行） */
  size?: 'sm' | 'md'
  selected?: boolean
  disabled?: boolean
  /** 读屏名；不给时读标题 */
  accessibilityLabel?: string
  testID?: string
  /** 根节点的布局类 */
  class?: string
}

/**
 * 带行尾操作的列表行（常用筛选：点行套用、行尾删除）：行本体铺满整行，悬停底、按下 selected-tint、内描焦点环都落在整行上；
 * 行尾操作压在行的右端、给它让出宽度，悬停到操作上时整行底不灭。按下不缩放（同 ListRow）；放在 ListBox 或浮层的 p-2 里。
 */
export function ListActionRow(props: ListActionRowProps) {
  /** 量到的操作宽：行本体的右内边距给它让位，文字不钻到删除钮底下 */
  const actionWidth = signal(24)
  const md = () => props.size === 'md'
  /** 行本体宽：减去左内边距与给行尾操作让出的右边距是标题可用宽；放不下才挂全文提示（同 ListRow，2026-11-27 组件交互复评） */
  const bodyWidth = signal(0)
  const titleTip = () => {
    const available = bodyWidth() - (md() ? 10 : 8) - (actionWidth() + 8)
    const size = TOUCH ? (md() ? 16 : 14) : md() ? 13 : 12
    return bodyWidth() > 0 && estimateTextWidth(props.title, size) * 1.1 <= available ? undefined : textTooltip(props.title)
  }
  return (
    <View
      class={`relative rounded-(--r-menu-item) ${TRANSITION.color} ${props.class ?? ''}`}
      classList={{
        // 行高随密度种子：sm = control-h-sm（默认 28）、md = control-h-lg（36）；高亮圆角同菜单项（ADR 0015）
        'h-(--control-h-sm)': !md(),
        'h-(--control-h-lg)': md(),
        'bg-selection': props.selected === true,
        'hover:bg-hover-tint': props.selected !== true && props.disabled !== true,
        'opacity-40': props.disabled === true,
      }}
    >
      <View
        role="button"
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel ?? props.title}
        accessibilityState={{ selected: props.selected === true, disabled: props.disabled === true }}
        disabled={props.disabled}
        onPress={() => props.onPress()}
        class={`absolute inset-0 justify-center rounded-(--r-menu-item) ${TRANSITION.color} ${FOCUS_RING_INSET} ${POINTER}`}
        classList={{ 'pl-2': !md(), 'pl-2.5': md(), 'active:bg-selected-tint': props.selected !== true }}
        style={{ paddingRight: actionWidth() + 8 }}
        onLayout={(e) => bodyWidth.set(e.bounds.size.width)}
      >
        <Text class="truncate text-popover-foreground" classList={{ [TEXT_SIZE.small]: !md(), [TEXT_SIZE.body]: md() }} tooltip={titleTip()}>
          {props.title}
        </Text>
      </View>
      <View
        class="absolute top-0 bottom-0 right-1 flex-row items-center"
        onLayout={(e) => actionWidth.set(e.bounds.size.width)}
      >
        {props.action}
      </View>
    </View>
  )
}
