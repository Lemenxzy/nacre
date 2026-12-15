import { Text, View, signal } from 'nsh'
import { noteFieldBlur, noteFieldFocus } from './focusMemory'
import { controlHeight, themedGap, themedRadius } from './controlMetrics'
import { TEXT_SIZE, TOUCH } from './textSize'
import type { InputRef, JSX } from 'nsh'
import { Input } from 'nsh/base'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { IconButton } from './IconButton'
import { textTooltip } from './HelpTip'
import { uiText } from '../text'
import { present, slot } from './slot'

const LINE_HEIGHT = 18
/** 手机输入框字阶 text-m-body 的行高（tailwind.json：16 × 1.5） */
const TOUCH_BODY_LINE = 24

/** 输入框上方的一枚引用（引用的消息、选中的文字） */
export type ComposerChip = {
  id: string
  text: string
  /** 文字前的类型图标，默认 chat */
  icon?: IconName
}

export type ComposerFrameProps = {
  /** 编辑器或框里的按钮有焦点：描边换 ring 50% + 15% 光晕。不给时跟内置输入框的焦点走 */
  focused?: boolean
  /**
   * 输入区禁用：底换 secondary、去掉描边，内置输入框不可编辑、chip 不能删、内置发送不可点；
   * leading / trailing / footer 里应用自己的按钮不受影响（会话已结束时的「发起会话」）
   */
  disabled?: boolean
  /** 一行里各件的纵向对齐：end（默认，输入长高时按钮留在末行）/ center（固定一行高的收起态） */
  align?: 'end' | 'center'
  /** 叠在框上的浮层锚点（联想、写作助手）；放在最前，不占排版 */
  overlay?: JSX.Element
  /** 可删的引用 chip，排在输入上方 */
  chips?: readonly ComposerChip[]
  onRemoveChip?: (id: string) => void
  /** chip 删除钮的读屏名，默认「移除」 */
  removeChipLabel?: string
  /** chip 区下方、输入上方的自由内容（引用条、待发附件） */
  header?: JSX.Element
  /** 横排时输入前（选图 +） */
  leading?: JSX.Element
  /** 横排时输入后、内置发送钮前（快捷键提示、应用自己的发送） */
  trailing?: JSX.Element
  /** 竖排：chip 与 header、输入、footer 上下排，leading / trailing / 内置发送不显示；默认横排一行 */
  stacked?: boolean
  /** 竖排时的底部一行（工具栏、发送提示、发送） */
  footer?: JSX.Element
  /** 底部一行的宽（窄时应用可以藏掉发送提示） */
  onFooterWidth?: (width: number) => void
  /** 点框里的空白处：应用把焦点交给编辑器 */
  onPress?: () => void
  /** 内置输入框的值（受控）；给了 children 时不用 */
  value?: string
  onChange?: (value: string) => void
  /** Return 提交（Shift+Return 换行）；能不能发由应用判断 */
  onSubmit?: () => void
  placeholder?: string
  /** 内置输入框的读屏名，默认同 placeholder */
  accessibilityLabel?: string
  inputRef?: (node: InputRef) => void
  /** 内置输入框随内容长高的上限（pt），超过后内部滚动 */
  maxHeight?: number
  /** 给了就在行尾放内置发送钮（主色圆钮） */
  onSend?: () => void
  /** 发送钮读屏名，默认「发送」 */
  sendLabel?: string
  /** 发送钮图标，默认 send */
  sendIcon?: IconName
  /** 能不能发（有内容、身份就绪）；false 时发送钮禁用 */
  canSend?: boolean
  /** 生成中：有 onStop 时行尾换成停止钮 */
  streaming?: boolean
  onStop?: () => void
  /** 停止钮读屏名，默认「停止」 */
  stopLabel?: string
  /** 根节点的布局类（外边距、flex），不改颜色 */
  class?: string
  /** 根节点；输入 `${testID}-input`、发送 `${testID}-send`、停止 `${testID}-stop`、chip 区 `${testID}-chips`、chip `${testID}-chip`、删除 `${testID}-chip-remove` */
  testID?: string
  /** 自带的编辑器（富文本）；不给时用内置的多行输入框 */
  children?: JSX.Element
}

/**
 * 通用输入外框：圆角卡片、焦点描边、可删的引用 chip、随内容长高的输入、行内发送 / 停止、禁用态。
 * 不拥有草稿与发送逻辑；会话输入区（自带编辑器）用 stacked 竖排：header、编辑器、footer
 */
export function ComposerFrame(props: ComposerFrameProps) {
  const sub = (name: string) => (props.testID ? `${props.testID}-${name}` : undefined)
  const disabled = () => props.disabled === true
  const inputFocused = signal(false)
  let composerInput: InputRef | undefined
  const focused = () => !disabled() && (props.focused ?? inputFocused())
  const height = signal(LINE_HEIGHT)
  // 手机横排：行尾的发送 / 停止钮底部抬起半个「单行输入块（行高 + 上下 6）与钮高」的差，单行时和输入行同一中线；
  // 多行时钮仍贴底，中线对着最后一行。单行高是输入框字阶 text-m-body 的行高（16 × 1.5），不取量到的内容高：一打开就是多行时量不到单行
  const sendLift = () => (TOUCH && props.align !== 'center' ? Math.max(0, (TOUCH_BODY_LINE + 12 - controlHeight('xs')) / 2) : 0)
  const stopping = () => props.streaming === true && props.onStop !== undefined
  const inline = () => props.stacked !== true
  // 底栏只在上下排时有：横排不读，免得建出看不见的子树；判断与渲染用同一份（slot.ts）
  const footer = slot(() => (inline() ? undefined : props.footer))
  return (
    <View // ui-detail-allow pressable-pointer: 点外框只是把焦点交给输入框，不是动作；输入区是 I 形
      testID={props.testID}
      class={`border ${props.class ?? ''}`}
      style={{ borderRadius: themedRadius(14) }}
      classList={{
        'bg-card': !disabled(),
        'bg-secondary border-transparent': disabled(),
        // 大面积输入区的焦点：描边 ring 50% + 15% 光晕。整块输入区四边都换色，面积远大于单行输入框，实色 ring 读成一圈黑框
        // （2026-11-27 用户审查「黑线太重」）；光标与光晕已标明焦点，不按 1.4.11 拉到 3:1（component-standard §15 D2）
        'border-ring/50 ring-2 ring-ring/15': focused(),
        'border-input': !focused() && !disabled(),
      }}
      onPress={props.onPress ? () => props.onPress?.() : undefined}
    >
      {props.overlay}
      <If when={(props.chips?.length ?? 0) > 0}>
        <View testID={sub('chips')} class="items-start gap-(--control-gap-sm) pl-3.5 pr-1.5 pt-2.5">
          <Each of={props.chips ?? []} key={(chip) => chip.id}>
            {(chip) => (
              <View testID={sub('chip')} class="max-w-full flex-row items-center gap-(--control-gap-sm) rounded-(--r-detail-md) border border-border bg-card py-1 pl-2.5 pr-1">
                <Icon name={chip().icon ?? 'chat'} size={12} color="muted-foreground" />
                <Text class={`shrink ${TEXT_SIZE.small} text-muted-foreground truncate`} tooltip={textTooltip(chip().text)}>
                  {chip().text}
                </Text>
                <IconButton
                  icon="close"
                  size="xs"
                  testID={sub('chip-remove')}
                  label={props.removeChipLabel ?? uiText('ui.composer.remove_chip')}
                  disabled={disabled()}
                  onPress={() => props.onRemoveChip?.(chip().id)}
                />
              </View>
            )}
          </Each>
        </View>
      </If>
      {props.header}
      <View
        class="flex-1 min-h-0"
        // 居中排布（会话输入区收起态）高度由外面定，上下不再加内边距，否则编辑器被挤低、与两侧按钮不齐
        classList={{ 'px-1.5': true, 'flex-row': inline(), 'py-1.5': inline() && props.align !== 'center', 'items-center': inline() && props.align === 'center', 'items-end': inline() && props.align !== 'center' }}
      >
        <If when={inline()}>{props.leading}</If>
        {props.children ?? (
          <Input
            testID={sub('input')}
            ref={(node) => {
              composerInput = node
              props.inputRef?.(node)
            }}
            accessibilityLabel={props.accessibilityLabel ?? props.placeholder}
            multiline
            submitBehavior="submit"
            value={props.value ?? ''}
            onChange={(e) => props.onChange?.(e.value)}
            onSubmit={() => props.onSubmit?.()}
            onFocus={() => {
              noteFieldFocus(composerInput)
              inputFocused.set(true)
            }}
            onBlur={() => {
              noteFieldBlur(composerInput)
              inputFocused.set(false)
            }}
            onContentSizeChange={(e) => height.set(Math.min(props.maxHeight ?? 108, Math.max(LINE_HEIGHT, e.size.height)))}
            placeholder={props.placeholder}
            disabled={disabled()}
            class={`flex-1 mx-2 my-1.5 ${TEXT_SIZE.body} text-foreground placeholder:text-muted-foreground`}
            style={{ height: height() }}
          />
        )}
        <If when={inline()}>
          {props.trailing}
          <View class="flex-row items-end" style={{ marginBottom: sendLift() }}>
            <If when={stopping()}>
              <IconButton icon="stop" variant="secondary" size={TOUCH ? 'xs' : 'md'} round class={TOUCH ? 'mr-1.5' : ''} testID={sub('stop')} label={props.stopLabel ?? uiText('ui.composer.stop')} onPress={() => props.onStop?.()} />
            </If>
            <If when={!stopping() && props.onSend}>
              <IconButton
                icon={props.sendIcon ?? 'send'}
                variant="primary"
                // 手机：可见 32 的圆（主流 IM 的发送钮 32–36），hitSlop 补到 44；桌面 32 档的 md
                size={TOUCH ? 'xs' : 'md'}
                round
                class={TOUCH ? 'mr-1.5' : ''}
                testID={sub('send')}
                label={props.sendLabel ?? uiText('ui.composer.send')}
                disabled={disabled() || props.canSend === false}
                onPress={() => props.onSend?.()}
              />
            </If>
          </View>
        </If>
      </View>
      <If when={!inline() && present(footer())}>
        <View class="flex-row items-center px-2.5 pt-1 pb-2.5" style={{ gap: themedGap(4, 2) }} onLayout={(e) => props.onFooterWidth?.(e.bounds.size.width)}>
          {footer() as JSX.Element}
        </View>
      </If>
    </View>
  )
}
