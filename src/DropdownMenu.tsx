import { Icon } from './Icon'
import { Text, View, cleanup, signal, untracked } from 'nsh'
import { Menu, MenuItem, MenuSeparator } from 'nsh/base'
import type { JSX } from 'nsh'
import { MENU_CURRENT_ROW } from './menuRow'
import { popupMotion } from './motion'
import { FLOAT_CLASS, FLOAT_INSET, floatStyle } from './surface'
import { trackPopup } from './menu'
import type { MenuEntry } from './menu'
import { TEXT_SIZE, TOUCH } from './textSize'
import { TouchDropdownMenu } from './touch/Menu'

/** 条件项写成 `cond && { … }`，假值跳过（与系统菜单、GrowMenu 一致） */
export type DropdownEntry = MenuEntry | null | undefined | false

/** 下拉菜单的面：浮层玻璃（surface.ts），行区内缩 6，最小宽 128（tokens 菜单最小宽），动效走 menu 档 */
// 行区内缩 6 不写在 popupClass 上：Menu 量面板宽高不算 popupClass 的内边距，内容会被判溢出 12pt、冒出滚动条压住快捷键，宽度也少 12 把文字截断（FINDINGS 65）；改在内层 View 上
export const MENU_POPUP = `${FLOAT_CLASS} min-w-32 max-w-80`

/**
 * 行与 GrowMenu 的行同尺寸：高 32、行区内缩 6（面板 p-1.5）、13pt 文字；Menu 把指针与方向键的焦点都给行，当前行只挂 focus:。
 * 当前行 menu-current 淡底、不加内环（菜单族一致，menuRow.tsx MENU_CURRENT_ROW）；高亮瞬时切换（component-standard.md §7）
 */
// 手机：行至少 44（iOS 菜单行、antd-mobile ActionSheet），菜单弹层在别的窗口里时结构 token 可能取不到，直接写死
const ROW = `${TOUCH ? 'min-h-11 px-3' : 'h-(--menu-item-h) px-2'} rounded-(--r-menu-item) flex-row items-center gap-2 ${MENU_CURRENT_ROW}`

/** 菜单里任一项有图标时，没图标的行也留同宽的图标位，文字起始线对齐（AppKit 同样） */
function Row(props: { item: MenuEntry; iconSlot: boolean; checkSlot: boolean; testID?: string }) {
  const destructive = () => props.item.destructive === true
  return (
    <MenuItem
      testID={props.testID}
      // 读屏名只读项名，快捷键不拼进去（和系统菜单一样）
      accessibilityLabel={props.item.label}
      class={ROW}
      disabled={props.item.disabled === true || !props.item.onSelect}
      checked={props.item.checked ?? null}
      onSelect={props.item.onSelect}
    >
      <If when={props.item.leading} else={
        <If when={props.item.icon} else={<If when={props.iconSlot}><View class={TOUCH ? 'w-4 h-4' : 'w-3.5 h-3.5'} /></If>}>
          {(name) => <Icon name={name()} size={14} color={destructive() ? 'destructive-text' : 'muted-foreground'} />}
        </If>
      }>
        <View class={`${TOUCH ? 'w-4 h-4' : 'w-3.5 h-3.5'} items-center justify-center`}>{props.item.leading}</View>
      </If>
      <Text class={`flex-1 truncate ${TEXT_SIZE.body}`} classList={{ 'text-popover-foreground': !destructive(), 'text-destructive-text': destructive() }}>
        {props.item.label}
      </Text>
      {/* 快捷键只在桌面画：手机没有键盘快捷键 */}
      <If when={!TOUCH && props.item.shortcut}>{(keys) => <Text class={`shrink-0 pl-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{keys()}</Text>}</If>
      {/* 勾在行尾的固定列（四种菜单统一放右）：菜单里任一项给了 checked 才留这一列，没勾的行也留位，快捷键竖向对齐 */}
      <If when={props.checkSlot}>
        <View class="w-4 h-4 items-center justify-center">
          <If when={props.item.checked === true}>
            <Icon name="check" size={14} color="selection-indicator" />
          </If>
        </View>
      </If>
    </MenuItem>
  )
}

/**
 * nsh/base Menu 里的一列项（行、组标题、分隔线）与行区内缩：DropdownMenu 与右键菜单（ContextMenu）共用，两处的面、行、键盘是一套。
 * 菜单里任一项有图标 / 勾时，其余行留同宽的位
 */
export function MenuEntries(props: { entries: readonly MenuEntry[]; testID?: string }) {
  /** 可选的行（不含组标题、分隔线）按顺序编号：`${testID}-item-${n}` */
  const rowIndex = (item: MenuEntry) => props.entries.filter((e) => e.type !== 'separator' && e.type !== 'heading').indexOf(item)
  const iconSlot = () => props.entries.some((item) => !!item.icon || !!item.leading)
  const checkSlot = () => props.entries.some((item) => item.checked !== undefined)
  return (
    <View class={FLOAT_INSET}>
      <Each of={props.entries} key={(_, index) => index}>
        {(item) => (
          // 组标题显式写 type: 'heading'；没有 onSelect 的普通项是禁用行（淡出）
          <If
            when={item().type === 'separator'}
            else={
              <If when={item().type !== 'heading'} else={<Text class={`h-7 ${TOUCH ? 'px-3' : 'px-2'} leading-7 truncate ${TEXT_SIZE.small} text-muted-foreground`}>{item().label}</Text>}>
                <Row item={item()} iconSlot={iconSlot()} checkSlot={checkSlot()} testID={props.testID ? `${props.testID}-item-${rowIndex(item())}` : undefined} />
              </If>
            }
          >
            <MenuSeparator class="h-px my-1 -mx-1 bg-border" />
          </If>
        )}
      </Each>
    </View>
  )
}

export type DropdownMenuProps = {
  /**
   * 触发器（一般是一枚 IconButton），按下开合。写成函数时拿到「菜单开着吗」：开着时把触发器的悬停提示收起
   * （NSH 不会替你收，提示会压在菜单第一行上，FINDINGS 49）。只调用一次，open 是读值函数，不会因开合重建触发器
   */
  trigger: JSX.Element | ((open: () => boolean) => JSX.Element)
  /** 菜单项，每次打开时取值；`{ type: 'separator' }` 是分隔线，只有 label 没有 onSelect 的是组标题 */
  items: () => readonly DropdownEntry[]
  /** 弹层落在触发器哪一侧，默认下 */
  placement?: 'top' | 'bottom' | 'left' | 'right'
  /** 与触发器对齐，默认 end：这些菜单都在窗口右侧，靠右不出界 */
  align?: 'start' | 'center' | 'end'
  offset?: number
  /** 指针停在触发器上 150ms 也展开（表格行尾「更多」）；悬停开着时再点触发器不收起 */
  openOnHover?: boolean
}

const HOVER_OPEN_DELAY = 150

/**
 * 按钮按下弹出的下拉菜单（网页版 DropdownMenu 的位置）：面、行高、字号与账号菜单 GrowMenu 一致，
 * 不再走系统菜单（系统菜单的字号与投影和应用里的弹层对不上）。
 * 自带 ↑↓ / Home / End / 首字母跳转、Esc 与点外关闭、读屏语义；选完收起。
 * 右键菜单用 ContextMenu（同一套面与行，锚在指针处）。
 * 触控端（touch/Menu.tsx）：同一份 items 画成锚在触发器旁的触控菜单（行高 44），不走 nsh/base Menu（它在手机上是底部面板）。
 */
export function DropdownMenu(props: DropdownMenuProps) {
  if (TOUCH) return TouchDropdownMenu(props)
  /** 条件项（`cond && { … }`）的假值在这里滤掉，Each 里就只剩真项 */
  const entries = () => props.items().filter((item): item is MenuEntry => Boolean(item))
  const open = signal(false)
  trackPopup(open)
  const trigger = typeof props.trigger === 'function' ? props.trigger(open) : props.trigger
  let openedByHover = false
  let overTrigger = false
  let hoverTimer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(hoverTimer))
  const enter = () => {
    overTrigger = true
    clearTimeout(hoverTimer)
    hoverTimer = setTimeout(() => {
      if (!overTrigger || untracked(open)) return
      openedByHover = true
      open.set(true)
    }, HOVER_OPEN_DELAY)
  }
  const leave = () => {
    overTrigger = false
    clearTimeout(hoverTimer)
  }
  const menu = (
    <Menu
      open={open()}
      placement={props.placement ?? 'bottom'}
      align={props.align ?? 'end'}
      offset={props.offset ?? 4}
      margin={8}
      popupClass={`${MENU_POPUP} ${popupMotion('menu').transition}`}
      popupStyle={floatStyle()}
      popupStartingClass={popupMotion('menu').starting}
      popupEndingClass={popupMotion('menu').ending}
      onOpenChange={(e) => {
        // 悬停已经展开时，指针还在触发器上的这一下点击是「我要它」，不当成收起
        const keep = !e.open && openedByHover && overTrigger && e.reason !== 'cancel' && e.reason !== 'select'
        openedByHover = false
        if (!keep) {
          open.set(e.open)
          if (!e.open && e.reason === 'cancel' && trigger && typeof trigger === 'object' && 'focus' in trigger) trigger.focus()
        }
      }}
      trigger={trigger}
    >
      <MenuEntries entries={entries()} />
    </Menu>
  )
  // 悬停听在包住 Menu 的一层上：包在触发器外，触发器会自己吞掉按下，Menu 收不到 triggerPress
  return props.openOnHover ? (
    <View onMouseEnter={enter} onMouseLeave={leave}>
      {menu}
    </View>
  ) : (
    menu
  )
}
