import { Text, View, effect, keymap, signal } from 'nsh'
import { useActive } from './Activity'
import { floatStyle } from './surface'
import { Select } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { COMBOBOX_POPUP_CLASS, COMBOBOX_SEARCH_THRESHOLD } from './Combobox'
import { estimateTextWidth, textTooltip } from './HelpTip'
import { Icon } from './Icon'
import { MENU_CURRENT_ROW, MENU_CURRENT_TEXT } from './menuRow'
import { TEXT_SIZE } from './textSize'
import { uiText } from '../text'
import { popupMotion } from './motion'
import { trackPopup } from './menu'
import { TOUCH } from './textSize'
import { TouchComboboxSheet } from './touch/Combobox'
import { TouchTrigger } from './touch/Sheet'

/** 选择框的一项。没有 Combobox 的 `keywords`：base Select 的搜索只按标题过滤，要按别名搜用 ComboboxPopover */
export type SelectOption = { value: string; label: string; disabled?: boolean; group?: string }

export type SelectMenuProps = {
  /** 菜单和选项测试标识的前缀。 */
  testID: string
  /** 字段的读屏名称，也是触控选择面板的标题。 */
  accessibilityLabel: string
  /** 按显示顺序排列的备选项。 */
  options: readonly SelectOption[]
  /** 当前选中项的值。 */
  value: string
  /** 选中其他选项时返回新值。 */
  onChange: (value: string) => void
  /** 触发器的外观；点它开合。写成函数时拿到开合状态，交给 `SelectTrigger expanded`（打开期间保持打开外观） */
  trigger: JSX.Element | ((open: () => boolean) => JSX.Element)
  /** 浮层最小宽；默认与触发器同宽，内容（最长选项、搜索提示）放不下才加宽，最大 320 */
  minWidth?: number
  /** 控制搜索行是否可见，默认在选项多于十个时显示。 */
  searchable?: boolean
  /** 弹出方向，默认 bottom；贴着窗口底部的（分页）用 top */
  placement?: 'top' | 'bottom'
  /** 禁用时不弹出（触发器自己负责禁用样式） */
  disabled?: boolean
  /** 触发器撑满所在行（表单里的整行选择框）；触发器自己要写 flex-1 */
  block?: boolean
}

/**
 * 单选下拉：nsh/base 的 Select，`cover={false}` 让列表弹在触发器下方（或上方）4pt，不按 macOS 弹出按钮的习惯盖住触发器（ADR 0026）；
 * 面、行、勾与筛选下拉（Combobox）同一套。Select 接管触发器的读屏：角色 combobox、名称取 accessibilityLabel、值取选中项标题。
 * 弹层没有 testID：选项行是 `${testID}-list-option-${value}`，搜索框是 `${testID}-list-search`，`${testID}-list` 是触发器本身
 */
export function SelectMenu(props: SelectMenuProps) {
  if (TOUCH) return TouchSelectMenu(props)
  const open = signal(false)
  // 开着时让出表格这类全局方向键 / 回车（menu.ts popupOpen）
  trackPopup(open)
  const trigger = typeof props.trigger === 'function' ? props.trigger(open) : props.trigger
  // 选中或 Esc 收起后焦点回到触发器（Select 自己不交还，原 Popover + Combobox 版也是这样补的）；Tab 收起时焦点照常移走
  const returnFocus = () => {
    if (trigger && typeof trigger === 'object' && 'focus' in trigger) (trigger as { focus: () => void }).focus()
  }
  // 单选 Tab / ⇧Tab 离开即收起（与 Combobox 同一写法）；无头测试的 keyboard.press('tab') 不经过 keymap，只能真窗口验证
  const active = useActive()
  effect(() => {
    if (!active() || !open()) return
    return keymap.bind({ tab: () => open.set(false), 'shift+tab': () => open.set(false) }, { when: 'always', passThrough: true })
  })
  const anchorWidth = signal(0)
  const placement = () => props.placement ?? 'bottom'
  const searchable = () => props.searchable ?? props.options.length > COMBOBOX_SEARCH_THRESHOLD
  // 宽度口径同 Combobox matchAnchor：与触发器同宽，最长选项（行内边距 28 + 行尾勾 24）或搜索提示放不下才加宽，最大 320（触发器更宽时随触发器）。
  // 行内容外面隔着一层按内容定宽的容器，行宽要写死，勾才落在行尾
  const overflow = () => props.options.length > 8
  const searchHint = () => uiText('ui.select.search_placeholder')
  const width = () => {
    const anchor = anchorWidth()
    const label = Math.max(0, ...props.options.map((o) => estimateTextWidth(o.label, 13)))
    const content = Math.max(label + 28 + 24 + (overflow() ? 10 : 0), searchable() ? estimateTextWidth(searchHint(), 13) + 46 : 0)
    return Math.ceil(Math.min(Math.max(320, anchor), Math.max(anchor, props.minWidth ?? 0, content)))
  }
  const rowWidth = () => width() - 28 - (overflow() ? 10 : 0)
  return (
    <View class={props.block ? 'self-stretch flex-row' : 'flex-row items-center'} onLayout={(e) => anchorWidth.set(e.bounds.size.width)}>
      <Select
        testID={`${props.testID}-list`}
        class={props.block ? 'flex-1 min-w-0 flex-row' : undefined}
        items={props.options.map((o) => ({ value: o.value, title: o.label, disabled: o.disabled, group: o.group }))}
        value={props.value}
        open={open()}
        onOpenChange={(e) => {
          open.set(e.open && props.disabled !== true)
          if (!e.open && (e.reason === 'cancel' || e.reason === 'select')) returnFocus()
        }}
        onChange={(e) => {
          if (e.value !== null && e.value !== props.value) props.onChange(e.value)
        }}
        disabled={props.disabled}
        accessibilityLabel={props.accessibilityLabel}
        cover={false}
        placement={placement()}
        align="start"
        offset={4}
        searchable={searchable()}
        searchPlaceholder={searchHint()}
        searchAccessibilityLabel={props.accessibilityLabel}
        searchTestID={`${props.testID}-list-search`}
        popupClass={`${COMBOBOX_POPUP_CLASS} ${popupMotion('menu', placement()).transition}`}
        popupStyle={[floatStyle(), { width: width() }]}
        popupStartingClass={popupMotion('menu', placement()).starting}
        popupEndingClass={popupMotion('menu').ending}
        searchClass={`h-9 px-3 mb-1.5 border-b border-border ${TEXT_SIZE.body} text-foreground placeholder:text-muted-foreground`}
        // 有搜索行时它的下边距已经隔开，列表只留下内边距
        listClass={`max-h-66 pb-1.5 ${searchable() ? '' : 'pt-1.5'}`}
        itemClass={`h-(--menu-item-h) ${SELECT_ITEM_CLASS}`}
        groupClass="h-7 mx-1.5 px-2 justify-center"
        renderGroup={(group) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{group.title}</Text>}
        empty={<Text class={`h-8 px-3 leading-8 ${TEXT_SIZE.small} text-muted-foreground`}>{uiText('ui.select.no_options')}</Text>}
        renderItem={(entry) => (
          // 勾在行尾固定 16 宽一列，与筛选下拉（Combobox）同一行样式
          <View testID={`${props.testID}-list-option-${entry.value}`} class="h-full flex-row items-center gap-2" style={{ width: rowWidth() }}>
            {/* 选项是用户数据，截断时悬停看全文（component-standard.md §6） */}
            <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} text-popover-foreground ${MENU_CURRENT_TEXT}`} tooltip={estimateTextWidth(entry.title, 13) > rowWidth() - 24 ? textTooltip(entry.title) : undefined}>
              {entry.title}
            </Text>
            <View testID={`${props.testID}-list-check-${entry.value}`} class="w-4 h-4 items-center justify-center opacity-0 group-selected:opacity-100">
              <Icon name="check" size={14} color="menu-indicator" />
            </View>
          </View>
        )}
        trigger={trigger}
      />
    </View>
  )
}

const SELECT_ITEM_CLASS = `relative px-2 mx-1.5 rounded-(--r-menu-item) flex-row items-center ${MENU_CURRENT_ROW}`

/** 读屏名里字段名与值之间的冒号：中日文全角，其余半角加空格 */
function colonOf(label: string): string {
  return /[\u3000-\u9fff\uff00-\uffef]/.test(label) ? '：' : ': '
}

/** 触控端：触发器照旧，按下从底部弹出选择面板（touch/Combobox.tsx），标题用字段名 */
function TouchSelectMenu(props: SelectMenuProps) {
  const open = signal(false)
  let trigger: ViewRef | undefined
  return (
    <View class={props.block ? 'self-stretch flex-row' : 'flex-row items-center'}>
      <TouchTrigger viewRef={(node) => { trigger = node }} block={props.block} disabled={props.disabled} expanded={open()} onPress={() => open.set(true)}
        label={`${props.accessibilityLabel}${colonOf(props.accessibilityLabel)}${props.options.find((o) => o.value === props.value)?.label ?? ''}`}>
        {typeof props.trigger === 'function' ? props.trigger(open) : props.trigger}
      </TouchTrigger>
      <TouchComboboxSheet
        testID={`${props.testID}-list`}
        open={open()}
        title={props.accessibilityLabel}
        accessibilityLabel={props.accessibilityLabel}
        options={props.options}
        value={[props.value]}
        searchable={props.searchable}
        onChange={(values) => {
          const next = values[0]
          if (next !== undefined && next !== props.value) props.onChange(next)
        }}
        onDone={() => { open.set(false); trigger?.focus() }}
      />
    </View>
  )
}
