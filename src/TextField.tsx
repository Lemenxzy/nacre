import { Text, View, announce, platform, screenReaderEnabled, signal } from 'nsh'
import type { InputRef, JSX, KeyboardType } from 'nsh'
import { Input } from 'nsh/base'
import { noteFieldBlur, noteFieldFocus } from './focusMemory'
import { charLength } from './format'
import { FIELD_BOX_BASE_SHAPE, FIELD_IDLE_BORDER } from './surface'
import { FieldDetails } from './Field'
import { uiText } from '../text'
import { TEXT_SIZE, TOUCH } from './textSize'
import { touchHitSlop } from './style'

export type TextFieldProps = {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onSubmit?: (value: string) => void
  /** 回车的行为：多行默认换行，单行默认提交 */
  submitBehavior?: 'submit' | 'blurAndSubmit' | 'newline'
  placeholder?: string
  multiline?: boolean
  /** 多行的固定高（pt）；不给时按 rows 行算 */
  height?: number
  /** 多行的行数（默认 3），每行 20 */
  rows?: number
  maxLength?: number
  /** 显示「已输入 / 上限」（配 maxLength）：单行在行尾，多行在右下角 */
  counter?: boolean
  /** 计数达到此字数时换警示色，不影响输入与校验 */
  counterWarnAt?: number
  disabled?: boolean
  invalid?: boolean
  autoFocus?: boolean
  autoCorrect?: boolean
  /** 原生软键盘布局；phone-pad 用于拨号，不负责号码格式化与校验 */
  keyboardType?: KeyboardType
  /** 单行大号等宽数字，适合键盘输入与屏上拨号键共用的号码框 */
  variant?: 'default' | 'dial'
  /** xs 24 / sm 28（默认）12pt；md 32 / lg 36 13pt（对话框表单用 md） */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** 框的宽度、外边距等 */
  class?: string
  /** 单行的前缀或多行输入上方的内容（如引用） */
  leading?: JSX.Element
  /** 行尾操作，多行时贴齐输入区域底部 */
  trailing?: JSX.Element
  /** 多行框底部一行（计数之外的东西：附件、提示） */
  footer?: JSX.Element
  testID?: string
  accessibilityLabel?: string
  inputRef?: (node: InputRef) => void
  onFocus?: () => void
  onBlur?: () => void
  onContentSizeChange?: (event: { size: { width: number; height: number } }) => void
  scrollbar?: boolean
}

/**
 * 全应用的输入框（搜索框除外，用 `SearchField`）：框画在外层（1pt control-border 边、field 底、聚焦时点缀色边 + 3pt 淡环），
 * 输入框本身不画边——NSH 的 Input 只画一边颜色时圆角会丢（见 src/surface.ts 的 FIELD_BOX），焦点环也要包住前后的附加元素。
 * invalid 时边改 destructive，聚焦时外加 2pt 65% 红环。
 */
export function TextField(props: TextFieldProps) {
  let inputNode: InputRef | undefined
  const field = FieldDetails()
  const label = () => props.accessibilityLabel ?? field?.label ?? props.placeholder
  const hint = () => [field?.required ? uiText('ui.field.required') : '', field?.error || field?.description].filter(Boolean).join(' · ')
  const size = () => props.size ?? 'sm'
  const big = () => size() === 'md' || size() === 'lg'
  const dial = () => props.variant === 'dial' && !multiline()
  const text = () => dial() ? `${TEXT_SIZE.title} tabular-nums` : TOUCH ? TEXT_SIZE.body : big() ? TEXT_SIZE.bodyLg : TEXT_SIZE.body
  const multiline = () => props.multiline === true
  const typedLength = signal(charLength(props.defaultValue ?? ''))
  const count = () => props.value === undefined ? typedLength() : charLength(props.value)
  const warn = () => props.counterWarnAt !== undefined && count() >= props.counterWarnAt
  const counted = () => props.counter === true && props.maxLength !== undefined
  const hasFooter = () => multiline() && (props.footer !== undefined || counted())
  const counter = () => (
    <Text class={`shrink-0 ${TEXT_SIZE.caption} tabular-nums`} classList={{ 'text-warning-text': warn(), 'text-muted-foreground': !warn() }}>{`${count()}/${props.maxLength}`}</Text>
  )
  const input = () => (
    <Input
      testID={props.testID}
      ref={(node) => {
        inputNode = node
        props.inputRef?.(node)
      }}
      accessibilityLabel={label()}
      accessibilityHint={hint() || undefined}
      accessibilityState={{ invalid: !!props.invalid, disabled: !!props.disabled }}
      value={props.value}
      defaultValue={props.defaultValue}
      placeholder={props.placeholder}
      multiline={props.multiline}
      maxLength={props.maxLength}
      autoFocus={props.autoFocus}
      autoCorrect={props.autoCorrect}
      keyboardType={props.keyboardType}
      scrollbar={props.scrollbar}
      submitBehavior={props.submitBehavior ?? (multiline() ? undefined : 'submit')}
      onChange={(e) => {
        if (props.value === undefined) typedLength.set(charLength(e.value))
        props.onChange?.(e.value)
      }}
      onSubmit={(e) => props.onSubmit?.(e.text)}
      onFocus={() => {
        noteFieldFocus(inputNode)
        if (multiline() && platform.os === 'macos' && screenReaderEnabled()) {
          const message = [label(), hint()].filter(Boolean).join(' · ')
          if (message) announce(message)
        }
        props.onFocus?.()
      }}
      onBlur={() => {
        noteFieldBlur(inputNode)
        props.onBlur?.()
      }}
      onContentSizeChange={(e) => props.onContentSizeChange?.(e)}
      // 占位走 token：原生占位色约 #838383（3.8:1），且和下拉、搜索的 muted-foreground 不一致
      class={`text-foreground placeholder:text-muted-foreground ${text()}`}
      classList={{ 'flex-1 min-w-0': !multiline() || props.trailing !== undefined, 'self-stretch': TOUCH && !multiline() }}
      style={multiline() ? { height: props.height ?? (props.rows ?? 3) * (TOUCH ? 24 : 20) } : undefined}
      // 禁用：不可编辑、退出 Tab 序列（nsh #3038 起禁用的 Input 不再停 Tab、不画焦点环）
      disabled={props.disabled === true}
    />
  )
  return (
    <View
      // 框本身的 testID（输入框是 testID）：量高、截图用
      testID={props.testID === undefined ? undefined : `${props.testID}-box`}
      // 手机 xs 可见 32：框上下补 6 的点击区，点在框外缘也聚焦输入（同 SelectTrigger、Button 的 xs）
      hitSlop={TOUCH && !multiline() && !dial() ? touchHitSlop(size()) : undefined}
      onPress={TOUCH && size() === 'xs' && !multiline() ? () => inputNode?.focus() : undefined}
      class={`${FIELD_BOX_BASE_SHAPE} ${props.class ?? ''}`}
      classList={{
        'rounded-(--r-control-xs)': size() === 'xs',
        'rounded-(--r-control-sm)': size() === 'sm',
        'rounded-(--r-control-md)': size() === 'md',
        'rounded-(--r-control-lg)': size() === 'lg',
        [`${FIELD_IDLE_BORDER} focus-within:border-ring focus-within:ring-ring/20`]: !props.invalid && !props.disabled,
        [TOUCH ? 'border-transparent' : 'border-input']: !props.invalid && !!props.disabled,
        // 出错聚焦：红边外加 2pt 65% 红环（对底 ≥ 3:1，WCAG 1.4.11；实色红环太刺眼、25% 光晕看不出，surface.ts INVALID_HALO_ALPHA）
        'border-destructive focus-within:ring-2 focus-within:ring-destructive/65': props.invalid === true,
        // 禁用的输入框：禁止指针（shadcn / reui 同）
        'opacity-40': props.disabled === true,
        'flex-row items-center gap-1.5': !multiline(),
        // 拨号框：桌面 40；手机与其他输入框同为 44
        [TOUCH ? 'h-11 pl-3 pr-1.5' : 'h-10 pl-3 pr-1.5']: dial(),
        'h-(--control-h-xs) px-(--field-px-xs)': !multiline() && !dial() && size() === 'xs',
        'h-(--control-h-sm) px-(--field-px-sm)': !multiline() && !dial() && size() === 'sm',
        'h-(--control-h-md) px-(--field-px-md)': !multiline() && !dial() && size() === 'md',
        'h-(--control-h-lg) px-(--field-px-lg)': !multiline() && !dial() && size() === 'lg',
        'gap-1 px-3 py-2.5': TOUCH && multiline(),
        'gap-1 px-2 py-1.5': !TOUCH && multiline() && !big(),
        'gap-1 px-2.5 py-2': !TOUCH && multiline() && big(),
      }}
    >
      {props.leading}
      <If when={multiline() && props.trailing !== undefined} else={input()}>
        <View class="flex-row items-end gap-2">
          <View
            class="flex-1 min-w-0 flex-row items-center"
            classList={{
              'min-h-(--control-h-xs)': size() === 'xs',
              'min-h-(--control-h-sm)': size() === 'sm',
              'min-h-(--control-h-md)': size() === 'md',
              'min-h-(--control-h-lg)': size() === 'lg',
            }}
          >
            {input()}
          </View>
          {props.trailing}
        </View>
      </If>
      <If when={!multiline()}>{props.trailing}</If>
      <If when={!multiline() && counted()}>{counter()}</If>
      <If when={hasFooter()}>
        <View class="flex-row items-center gap-2">
          <View class="flex-1 min-w-0 flex-row items-center">{props.footer}</View>
          <If when={counted()}>{counter()}</If>
        </View>
      </If>
    </View>
  )
}
