import { View, signal } from 'nsh'
import { floatStyle } from './surface'
import { Popover } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { COMBOBOX_POPUP_CLASS, Combobox } from './Combobox'
import type { ComboboxOption } from './Combobox'
import { popupMotion } from './motion'
import { trackPopup } from './menu'
import { TOUCH } from './textSize'
import { TouchComboboxSheet } from './touch/Combobox'
import { TouchTrigger } from './touch/Sheet'

export type SelectMenuProps = {
  /** 菜单和选项测试标识的前缀。 */
  testID: string
  /** 字段的读屏名称，也是触控选择面板的标题。 */
  accessibilityLabel: string
  /** 按显示顺序排列的备选项。 */
  options: readonly ComboboxOption[]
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
 * 单选下拉：触发器下方（或上方）4pt 弹出，面与筛选下拉相同（Combobox）。
 * 不用 nsh/base 的 Select：它在 macOS 上把选中项对齐盖在触发器上，且不认 placement（FINDINGS）。
 */
export function SelectMenu(props: SelectMenuProps) {
  if (TOUCH) return TouchSelectMenu(props)
  const open = signal(false)
  // 开着时让出表格这类全局方向键 / 回车（menu.ts popupOpen）
  trackPopup(open)
  const trigger = typeof props.trigger === 'function' ? props.trigger(open) : props.trigger
  const close = (returnFocus: boolean) => {
    if (!open()) return
    open.set(false)
    if (returnFocus && trigger && typeof trigger === 'object' && 'focus' in trigger) trigger.focus()
  }
  const anchorWidth = signal(0)
  return (
    <View class={props.block ? 'self-stretch flex-row' : 'flex-row items-center'} onLayout={(e) => anchorWidth.set(e.bounds.size.width)}>
      <Popover
        // 整行模式：Popover 自己的宿主也要撑开，触发器的 flex-1 才有效
        class={props.block ? 'flex-1 min-w-0 flex-row' : undefined}
        open={open()}
        onOpenChange={(e) => {
          if (e.open) open.set(props.disabled !== true)
          else close(e.reason === 'cancel')
        }}
        placement={props.placement ?? 'bottom'}
        align="start"
        offset={4}
        popupClass={`${COMBOBOX_POPUP_CLASS} ${popupMotion('menu', props.placement ?? 'bottom').transition}`}
        popupStyle={floatStyle()}
        popupStartingClass={popupMotion('menu', props.placement ?? 'bottom').starting}
        popupEndingClass={popupMotion('menu').ending}
        trigger={trigger}
      >
        <Combobox
          testID={`${props.testID}-list`}
          accessibilityLabel={props.accessibilityLabel}
          options={props.options}
          value={[props.value]}
          anchorWidth={anchorWidth()}
          minWidth={props.minWidth}
          matchAnchor
          searchable={props.searchable}
          onChange={(values) => {
            const next = values[0]
            if (next !== undefined && next !== props.value) props.onChange(next)
          }}
          onDone={(reason) => close(reason !== 'tab')}
        />
      </Popover>
    </View>
  )
}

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
