import { View } from 'nsh'
import { Icon } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
import { TOUCH } from './textSize'
import { TRANSITION } from './motionTokens'

/** 勾选标记（桌面 16 方框，手机 22 圆——iOS、antd-mobile、Ionic 的触控勾选都是圆）：未选 1pt input 边；勾选 / 半选 primary 底 + primary-foreground 勾。只画框，点击区由外层给 */
export function CheckMark(props: { checked: boolean; mixed?: boolean }) {
  const on = () => props.checked || props.mixed === true
  return (
    <View
      class={`${TOUCH ? 'w-[22px] h-[22px] rounded-full border-[1.5px]' : 'w-4 h-4 rounded-[4px] border'} shrink-0 items-center justify-center ${TRANSITION.state}`}
      classList={{ 'bg-primary border-primary': on(), 'bg-background border-control-border': !on() }}
    >
      <If when={on()}>
        <Icon name={props.mixed ? 'minus' : 'check'} size={TOUCH ? 11 : 12} color="primary-foreground" />
      </If>
    </View>
  )
}

export type CheckBoxProps = {
  checked: boolean
  /** 半选（全选列表头、树的父节点）：画横杠，读屏报 mixed；点一下的去向由 onChange 决定 */
  mixed?: boolean
  disabled?: boolean
  /** 读屏名（框旁没有可见文字，必须给） */
  label: string
  /** 回调与勾选家族一致：拿到点击后应有的新值（!checked；半选时为 true） */
  onChange: (checked: boolean) => void
  testID?: string
}

/** 勾选框：桌面 24 方形点击区、16 方框；手机 22 圆、hitSlop 补到 44 的点击区；只要框不要字。带文字的用 `CheckRow`，两者回调同为 `onChange(checked)` */
export function CheckBox(props: CheckBoxProps) {
  return (
    <View
      role="checkbox"
      testID={props.testID}
      accessibilityLabel={props.label}
      accessibilityState={{ checked: props.mixed ? 'mixed' : props.checked, disabled: props.disabled === true }}
      disabled={props.disabled}
      onPress={() => props.onChange(props.mixed === true ? true : !props.checked)}
      hitSlop={TOUCH ? 11 : undefined}
      class={`${TOUCH ? 'w-[22px] h-[22px] rounded-full' : 'w-6 h-6 rounded-md'} shrink-0 items-center justify-center disabled:opacity-40 ${FOCUS_RING} ${POINTER}`}
    >
      <CheckMark checked={props.checked} mixed={props.mixed} />
    </View>
  )
}
