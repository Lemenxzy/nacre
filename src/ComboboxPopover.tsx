import { signal } from 'nsh'
import type { JSX } from 'nsh'
import { Popover } from 'nsh/base'
import { COMBOBOX_POPUP_CLASS, Combobox } from './Combobox'
import type { ComboboxProps } from './Combobox'
import { popupMotion } from './motion'
import { floatStyle } from './surface'
import { TOUCH } from './textSize'
import { TouchComboboxSheet } from './touch/Combobox'
import { TouchTrigger } from './touch/Sheet'

export type ComboboxPopoverProps = Omit<ComboboxProps, 'onDone'> & {
  /** 触发器（芯片、按钮）；按下开合 */
  trigger: JSX.Element
  /** 触控端面板标题：字段名 */
  title: string
  disabled?: boolean
  /** 触发器是整行（列表行、设置项）：触控端触发器撑满所在行，不按内容收窄；桌面 Popover 宿主本来就撑开 */
  block?: boolean
}

/**
 * 「触发器 + 选项列表」一体：桌面是触发器下方 4pt 的 Combobox 浮层，触控端是底部选择面板。
 * 业务视图（筛选芯片这类）只用它，不自己判断端。
 */
export function ComboboxPopover(props: ComboboxPopoverProps) {
  const open = signal(false)
  const close = () => open.set(false)
  // 手机触发器的读屏名：字段名（accessibilityLabel，没有就用面板标题）+ 已选项
  const touchName = () => {
    const name = props.accessibilityLabel ?? props.title
    const picked = props.options.filter((o) => props.value.includes(o.value)).map((o) => o.label).join('、')
    if (!picked) return name
    return `${name}${/[\u3000-\u9fff\uff00-\uffef]/.test(name) ? '：' : ': '}${picked}`
  }
  if (TOUCH) {
    return (
      <>
        <TouchTrigger block={props.block} disabled={props.disabled} expanded={open()} label={touchName()} onPress={() => open.set(true)}>
          {props.trigger}
        </TouchTrigger>
        <TouchComboboxSheet
          testID={props.testID}
          open={open()}
          title={props.title}
          options={props.options}
          value={props.value}
          multiple={props.multiple}
          searchable={props.searchable}
          searchPlaceholder={props.searchPlaceholder}
          accessibilityLabel={props.accessibilityLabel}
          leading={props.leading}
          trailing={props.trailing}
          onChange={(values) => props.onChange(values)}
          onDone={close}
        />
      </>
    )
  }
  return (
    <Popover
      open={open()}
      onOpenChange={(e) => open.set(e.open && props.disabled !== true)}
      placement="bottom"
      align="start"
      offset={4}
      popupClass={`${COMBOBOX_POPUP_CLASS} ${popupMotion('menu').transition}`}
      popupStyle={floatStyle()}
      popupStartingClass={popupMotion('menu').starting}
      popupEndingClass={popupMotion('menu').ending}
      trigger={props.trigger}
    >
      <Combobox
        testID={props.testID}
        options={props.options}
        value={props.value}
        multiple={props.multiple}
        searchable={props.searchable}
        searchPlaceholder={props.searchPlaceholder}
        accessibilityLabel={props.accessibilityLabel}
        leading={props.leading}
        trailing={props.trailing}
        onChange={(values) => props.onChange(values)}
        onDone={close}
      />
    </Popover>
  )
}
