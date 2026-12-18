import { Text, View } from 'nsh'
import { TEXT_SIZE } from './textSize'
import { CopyButton } from './CopyButton'
import { CopyText } from './CopyText'
import { Icon } from './Icon'
import { textTooltip } from './HelpTip'
import { IconButton } from './IconButton'
import { Swap } from './motion'
import { uiText } from '../text'
import { EMPTY_VALUE } from './format'

export type RevealableValueProps = {
  /** 当前允许显示的内容。请求与权限由调用方管理。 */
  value: string
  masked: boolean
  toggleLabel?: string
  onToggle?: () => void
  /** 由行菜单负责切换时，用非交互图标显示当前状态。 */
  indicator?: boolean
  loading?: boolean
  copyable?: boolean
  /** 复制入口：button（默认）在眼睛后面放复制图标；text 点值本身就复制（同 CopyText），字段表这类整段值可点的场景用。挂载时定，之后不切换 */
  copyMode?: 'button' | 'text'
  hoverCopy?: boolean
  /** 默认只截断脱敏值。传 false 允许脱敏值和明文都换行，传 true 让两者都保持单行。 */
  truncate?: boolean
  textClass?: string
  testID?: string
  copyTestID?: string
  /** 复制成功的文案（手机 toast、桌面读屏名），默认「已复制」 */
  copiedLabel?: string
}

export function RevealableValue(props: RevealableValueProps) {
  const copyOnText = props.copyMode === 'text'
  const text = (
    <Swap value={props.masked} class="shrink min-w-0">
      <Text testID={props.testID} class={`tabular-nums ${props.textClass ?? TEXT_SIZE.small}`}
        classList={{ truncate: props.truncate ?? props.masked, 'text-foreground': !!props.value && props.textClass === undefined, 'text-text-tertiary font-normal': !props.value }}
        tooltip={props.truncate ? textTooltip(props.value) : undefined}
        accessibilityLabel={!props.value ? uiText('ui.common.no_data') : props.masked ? `${props.value} ${uiText('ui.description.masked')}` : undefined}>
        {props.value || EMPTY_VALUE}
      </Text>
    </Swap>
  )
  return (
    <View class="shrink min-w-0 flex-row items-center gap-1" classList={{ group: !copyOnText }}>
      {/* 点值复制时眼睛放在 CopyText 外面（CopyText 里不嵌别的按钮），根上也不挂 group：悬停眼睛不该亮复制图标 */}
      {copyOnText
        ? <CopyText value={props.copyable && !props.masked ? props.value : ''} testID={props.copyTestID} class="shrink">{text}</CopyText>
        : text}
      <If when={props.onToggle} else={
        <If when={props.indicator}>
          <Icon name={props.loading ? 'loader' : props.masked ? 'eye-off' : 'eye'} size={12}
            color="text-tertiary" class={props.loading ? 'animate-spin' : undefined} />
        </If>
      }>
        {(toggle) => <IconButton size="2xs" icon={props.masked ? 'eye' : 'eye-off'} loading={props.loading}
          label={props.toggleLabel ?? uiText(props.masked ? 'ui.common.expand' : 'ui.common.collapse')} testID={props.testID ? `${props.testID}-reveal` : undefined} onPress={() => toggle()()} />}
      </If>
      <If when={!copyOnText && props.copyable && !props.masked && !!props.value}>
        <CopyButton value={props.value} reveal={props.hoverCopy} copiedLabel={props.copiedLabel} testID={props.copyTestID} />
      </If>
    </View>
  )
}
