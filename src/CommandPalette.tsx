import { Text, View, cleanup, computed, createMotion, effect, keymap, signal, windowSize, safeArea } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Command, Dialog as ModalLayer } from 'nsh/base'
import type { CommandEntry, CommandGroup } from 'nsh/base'
import { Icon } from './Icon'
import { Kbd } from './Kbd'
import { MENU_CURRENT_ROW, MENU_CURRENT_TEXT } from './menuRow'
import { TRANSITION } from './motionTokens'
import { FLOAT_CLASS, floatStyle } from './surface'
import { FOCUS_RING, MOTION, POINTER } from './motion'
import { uiText } from '../text'
import { holdPopup } from './menu'
import { TEXT_SIZE, TOUCH } from './textSize'

/** 命令面板的一行：`id` 唯一、只用来识别（不显示）；`keywords` 是标签以外也能搜到它的词；同 `group` 的相邻项归在一个组标题下 */
export type CommandPaletteItem = {
  id: string
  label: string
  group?: string
  keywords?: readonly string[]
  /** 行尾显示的快捷键，按 keymap 的写法（`"mod+shift+p"`），显示成 `⇧⌘P`；只显示，绑定由应用自己做 */
  shortcut?: string
  disabled?: boolean
}

export type CommandPaletteProps<T extends CommandPaletteItem> = {
  /** 开着吗（受控）：关时整块卸载 */
  open: boolean
  /** 搜索词（受控）；不给时面板自己管，每次打开都是空的 */
  query?: string
  /** 输入或 Esc 清空搜索词时回调；受控时在这里改 `query` */
  onQueryChange?: (query: string) => void
  /** 全部可选项，按显示顺序；面板按标签与 keywords 过滤（不分大小写），没有命中的组整组不显示 */
  items: readonly T[]
  /** false：按调用方给的顺序展示全部结果，不再按搜索词过滤 */
  shouldFilter?: boolean
  /** 搜索进行中，搜索框末尾显示加载提示 */
  loading?: boolean
  /** 自定义行内容；返回 null 时仍用默认的标签、快捷键 */
  renderItem?: (item: T) => JSX.Element | null
  /** 高亮项的只读预览；返回 null 时不占用预览面 */
  renderPreview?: (item: T) => JSX.Element | null
  /** 执行前决定最终选项；返回 null 保持打开。换词、另选或关闭会作废先前的等待 */
  resolveSelection?: (item: T) => T | null | Promise<T | null>
  /**
   * 选了一项（回车、点按）：回传 `items` 里的那一项本身（应用可以在项上带执行函数）。
   * 面板在当拍取出这一项，再收起（`onClose`）、焦点归位，最后回调：命令自己挪焦点不会被抢回去，应用也不必在面板卸载后再查条目
   */
  onSelect: (item: T) => void
  /** 要关：Esc（搜索词为空时；有词时 Esc 先清空）、点面板外、选完 */
  onClose: () => void
  /** 收起后把键盘焦点交给谁；不给时交还打开前有焦点的视图（平台的模态层自己还） */
  returnFocus?: () => ViewRef | undefined
  /** 搜索框的占位 */
  placeholder?: string
  /** 读屏对面板（也是对搜索框）的称呼 */
  accessibilityLabel?: string
  /** 没有命中时的一句话，默认「没有匹配的结果」 */
  emptyText?: string
  /** 宽度（pt），默认 520 */
  width?: number
  /** 面板的 testID（`app.type` 打字落到面板里的搜索框） */
  testID?: string
}

/** 列表限高（与 listClass 的 max-h-[360px] 同步）与估高用的尺寸：行 32（--menu-item-h）、组标题 26（pt-2 + 11pt 字 + pb-1）、列表顶留白 4 */
const LIST_MAX_H = 360
const ROW_H = 32
const GROUP_H = 26
const LIST_PAD = 4
/** 覆盖式滚动条的让位（同 Combobox） */
const SCROLLBAR_GUTTER = 10
const PREVIEW_WIDTH = 360
const PREVIEW_GAP = 12

function Panel<T extends CommandPaletteItem>(outer: { p: CommandPaletteProps<T> }) {
  const props = outer.p
  cleanup(holdPopup())
  let selection = 0
  let restored = false
  const restore = () => {
    if (restored) return
    restored = true
    props.returnFocus?.()?.focus()
  }
  cleanup(() => {
    selection++
    restore()
  })
  const close = () => {
    selection++
    restore()
    props.onClose()
  }
  // 不受控时自己记搜索词：估算列表高要用
  const typed = signal('')
  // 受控搜索词也可能由调用方改动（包括先改走又改回）。
  effect(() => {
    void props.query
    selection++
  })
  const query = () => (props.query ?? typed()).trim().toLocaleLowerCase()
  const byId = computed(() => new Map(props.items.map((item) => [item.id, item])))
  const highlighted = signal<string | null>(null)
  const preview = computed(() => {
    const id = highlighted()
    const item = id == null ? undefined : byId().get(id)
    return item && props.renderPreview ? props.renderPreview(item) : null
  })
  const width = () => TOUCH ? Math.min(props.width ?? 520, Math.max(0, windowSize().width - 32)) : (props.width ?? 520)
  // 详情在右边时给它留出窗口内的空间；窄到排不下两栏时改排在面板下方。
  const sideBySide = () => windowSize().width >= width() + PREVIEW_GAP + PREVIEW_WIDTH + 2 * PREVIEW_GAP
  const shift = () => props.renderPreview && sideBySide() ? Math.max(0, PREVIEW_WIDTH + 2 * PREVIEW_GAP - (windowSize().width - width()) / 2) : 0
  const matches = (item: T) => {
    const q = query()
    return !q || item.label.toLocaleLowerCase().includes(q) || (item.keywords ?? []).some((word) => word.toLocaleLowerCase().includes(q))
  }
  // 列表会出滚动条吗：按 Command 的过滤规则（标签或关键词含搜索词、不分大小写）估算内容高，超过列表限高就是会滚
  const overflow = () => {
    const shown = props.shouldFilter === false ? props.items : props.items.filter(matches)
    const groups = shown.filter((item, i) => i === 0 || item.group !== shown[i - 1].group).filter((item) => item.group).length
    return LIST_PAD + shown.length * ROW_H + groups * GROUP_H > LIST_MAX_H
  }
  // 行内容定宽（FINDINGS 79）：面板宽 − 行区内缩 6×2 − 行内边距 8×2；会滚时再给覆盖式滚动条让 10（同 Combobox），快捷键不被压住
  const rowWidth = () => width() - 12 - 16 - (props.renderItem || overflow() ? SCROLLBAR_GUTTER : 0)
  // 焦点在搜索框里时 Esc 先归输入框（清空搜索词），搜索词为空时 Command 报 onCancel；模态层的取消兜住其余情况
  const select = async (id: string) => {
    const seq = ++selection
    const item = byId().get(id)
    if (!item || item.disabled) return
    const result = props.resolveSelection ? props.resolveSelection(item) : item
    const resolved = result instanceof Promise ? await result : result
    if (!resolved || seq !== selection || !props.open) return
    const chosen = byId().get(resolved.id)
    if (!chosen || chosen.disabled) return
    close()
    props.onSelect(chosen)
  }
  // 同 Dialog 的进场：模态层首帧位置可能还没落定，不透明地直接画出来会看到面板从一侧闪到中间
  const card = createMotion({ enter: MOTION.popIn })
  return (
    // 面板离窗口顶 120：落在标题栏下方、视线高度（Spotlight / VS Code 同样不居中）
    <ModalLayer
      open
      animation="none"
      role="dialog"
      accessibilityLabel={props.accessibilityLabel}
      onOpenChange={close}
      class="absolute inset-0 px-4 items-center"
      style={{ paddingTop: TOUCH ? safeArea().top + 16 : 120 }}
    >
      {/* 点面板外关闭：这一层只接指针，不当 Tab 停靠点 */}
      <View class="absolute inset-0" focusable={false} onPress={close} />
      <View style={{ width: width(), marginRight: 2 * shift() }}>
        <View testID={props.testID} class={`pb-1.5 ${FLOAT_CLASS}`} style={{ ...floatStyle(), ...card.style }}>
          <Command
            autoFocus
            filterable={props.shouldFilter !== false}
            loading={props.loading}
            placeholder={props.placeholder}
            items={props.items.map(({ id, label, group, keywords, shortcut, disabled }) => ({ id, label, group, keywords: [...(keywords ?? [])], shortcut, disabled }))}
            query={props.query ?? null}
            onQueryChange={(e) => {
              selection++
              typed.set(e.query)
              props.onQueryChange?.(e.query)
            }}
            onSelect={(e) => select(e.id)}
            onCancel={close}
            onHighlightChange={(e) => highlighted.set(e.highlighted)}
            accessibilityLabel={props.accessibilityLabel}
            searchPrefix={<Icon name="search" size={16} color="muted-foreground" />}
            searchSuffix={<If when={props.loading}><Icon name="loader" size={14} color="text-tertiary" /></If>}
            searchBarClass="flex-row items-center gap-2 px-3 h-11 mb-1.5 border-b border-border"
            searchClass={`flex-1 ${TEXT_SIZE.body} text-popover-foreground placeholder:text-muted-foreground`}
            listClass="max-h-[360px] pt-1"
            itemClass={`flex-row items-center min-h-(--menu-item-h) px-2 mx-1.5 rounded-(--r-menu-item) ${MENU_CURRENT_ROW}`}
            groupClass="mx-1.5 px-2 pt-2 pb-1"
            separator={false}
            renderGroup={(group: CommandGroup) => <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{group.heading}</Text>}
            renderItem={(entry: CommandEntry) => {
              const item = byId().get(entry.id)
              return (
                <View class="flex-row items-center gap-2" style={{ width: rowWidth() }}>
                  {(item && props.renderItem?.(item)) ?? (
                    <>
                      <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} text-popover-foreground ${MENU_CURRENT_TEXT}`}>{entry.label}</Text>
                      {entry.shortcutLabel ? <Text class={`shrink-0 pl-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums ${MENU_CURRENT_TEXT}`}>{entry.shortcutLabel}</Text> : null}
                    </>
                  )}
                </View>
              )
            }}
            empty={
              <View testID={props.testID ? `${props.testID}-empty` : undefined} class="h-16 items-center justify-center">
                <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{props.emptyText ?? uiText('ui.command.no_results')}</Text>
              </View>
            }
          />
        </View>
        <If when={preview()}>
          {(el) => (
            <View
              testID={props.testID ? `${props.testID}-detail` : undefined}
              class={FLOAT_CLASS}
              style={{ ...floatStyle(), ...(sideBySide() ? { width: PREVIEW_WIDTH, position: 'absolute' as const, left: width() + PREVIEW_GAP, top: 0 } : { width: width(), marginTop: PREVIEW_GAP }) }}
            >
              {el()}
            </View>
          )}
        </If>
      </View>
    </ModalLayer>
  )
}

/**
 * 命令面板（⌘K）：模态的搜索框 + 分组命令列表。搜索按标签与 keywords 过滤，行尾显示快捷键，没有命中时说一句话。
 * ↑↓ 移动当前行、回车执行、Esc 先清空再关闭、点外面关闭；开着时 Tab 只在面板里转，关闭后焦点回到打开前的位置（或 returnFocus）。
 * 命令从哪来、执行什么由应用决定：`items` 只是显示与搜索用的数据，`onSelect` 拿 id 去执行
 */
export function CommandPalette<T extends CommandPaletteItem>(props: CommandPaletteProps<T>) {
  return (
    <If when={props.open}>
      <Panel p={props} />
    </If>
  )
}

export type CommandTriggerProps = {
  /** 框里的提示字（「全局搜索」），也是默认读屏名 */
  label: string
  /** 右侧键帽显示的快捷键，按 keymap 的写法（`"mod+k"`） */
  shortcut?: string
  /** 按下（点按、空格、回车）：打开命令面板 */
  onPress: () => void
  /** 宽度（pt），默认 264 */
  width?: number
  /** 读屏名，默认 label；它其实是打开命令面板的按钮，可以写「命令面板」 */
  accessibilityLabel?: string
  /** 按钮的 testID */
  testID?: string
  /** 关闭命令面板后焦点要回到这里时，把 ref 交给 CommandPalette 的 returnFocus */
  viewRef?: (node: ViewRef) => void
}

/**
 * 长得像搜索框的按钮：标题栏中间的全局搜索入口，按下打开命令面板。
 * 落在窗口材质（chrome）上：半透明填充、无描边（macOS 工具栏搜索同理），悬停与按下各加深一档；有焦点环
 */
export function CommandTrigger(props: CommandTriggerProps) {
  return (
    <View
      role="button"
      testID={props.testID}
      ref={(node: ViewRef) => props.viewRef?.(node)}
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      onPress={() => props.onPress()}
      class={`${TOUCH ? 'h-11' : 'h-7'} max-w-full flex-row items-center gap-1.5 px-2 rounded-md bg-chrome-fill hover:bg-chrome-hover active:bg-chrome-press ${TRANSITION.color} ${FOCUS_RING} ${POINTER}`}
      style={{ width: props.width ?? 264 }}
    >
      <Icon name="search" size={14} color="text-secondary" />
      {/* 落在窗口材质上：muted-foreground 只有 4.14:1，用 text-secondary */}
      <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-text-secondary`}>{props.label}</Text>
      <If when={props.shortcut}>{(keys) => <Kbd bare>{keymap.label(keys())}</Kbd>}</If>
    </View>
  )
}
