import { charLength } from '../format'
import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { Input } from 'nsh/base'
import { Icon } from '../Icon'
import { TEXT_SIZE } from '../textSize'
import { FOCUS_RING_INSET } from '../motion'
import { TRANSITION } from '../motionTokens'
import { TOUCH_CELL, touchSeparator } from './list'

export type TouchValueRowProps = {
  testID?: string
  label: string
  /** 当前值；空时显示 placeholder（灰） */
  value?: string
  placeholder?: string
  /** 标签后的小标记（AI 回填） */
  labelAccessory?: JSX.Element
  invalid?: boolean
  disabled?: boolean
  onPress?: () => void
}

/**
 * 表单里的「字段 → 值」行（iOS 设置页惯例）：左字段名、右当前值（长值换行显示全，不截断）、末尾 ›，点了打开选择面板。
 * 放在 TouchGroup 里，行间分隔由组负责。
 */
export function TouchValueRow(props: TouchValueRowProps) {
  return (
    <View class={touchSeparator()}>
      <View
        role={props.onPress ? 'button' : undefined}
        testID={props.testID}
        accessibilityLabel={props.value ? `${props.label} ${props.value}` : props.label}
        disabled={props.disabled}
        accessibilityState={{ invalid: !!props.invalid, disabled: !!props.disabled }}
        onPress={props.onPress}
        class={`min-h-12 ${TOUCH_CELL} py-3 flex-row items-center gap-3 ${FOCUS_RING_INSET} ${TRANSITION.state}`}
        classList={{ 'active:bg-highlight': !!props.onPress && !props.disabled }}
      >
        {/* 置灰只淡内容：整行 40% 会让卡片底半透明、透出外层铺的分隔线色，成了一条灰带（同 TouchRow） */}
        <View class="flex-1 min-w-0 flex-row items-center gap-3" classList={{ 'opacity-40': !!props.disabled }}>
        <View class="max-w-[48%] flex-row items-center gap-1">
          <Text class={`shrink min-w-0 ${TEXT_SIZE.body}`} classList={{ 'text-foreground': !props.invalid, 'text-destructive-text': !!props.invalid }}>
            {props.label}
          </Text>
          {props.labelAccessory}
        </View>
        <Text class={`flex-1 min-w-0 text-right ${TEXT_SIZE.body}`} classList={{ 'text-text-secondary': !!props.value, 'text-muted-foreground': !props.value }}>
          {props.value || props.placeholder || ''}
        </Text>
        <If when={props.onPress}><Icon name="chevron-right" size={14} color="text-tertiary" /></If>
        </View>
      </View>
    </View>
  )
}

export type TouchTextAreaProps = {
  testID?: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  maxLength?: number
  /** 输入区最小高，默认 120 */
  minHeight?: number
  onFocus?: () => void
}

/** 多行输入卡片：卡片底、16 号字、右下字数（超出变红）；放在 TouchGroup 里当一整块 */
export function TouchTextArea(props: TouchTextAreaProps) {
  const over = () => props.maxLength !== undefined && charLength(props.value) > props.maxLength
  return (
    <View class="px-4 pt-3 pb-2 gap-1">
      <Input
        testID={props.testID}
        accessibilityLabel={props.label}
        multiline
        value={props.value}
        placeholder={props.placeholder ?? props.label}
        onChange={(e) => props.onChange(e.value)}
        onFocus={() => props.onFocus?.()}
        class={`${TEXT_SIZE.body} text-foreground placeholder:text-muted-foreground`}
        style={{ minHeight: props.minHeight ?? 120 }}
      />
      <If when={props.maxLength !== undefined}>
        <Text class={`self-end ${TEXT_SIZE.caption} tabular-nums`} classList={{ 'text-muted-foreground': !over(), 'text-destructive': over() }}>
          {`${charLength(props.value)}/${props.maxLength}`}
        </Text>
      </If>
    </View>
  )
}
