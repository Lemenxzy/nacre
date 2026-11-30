import { Text, View } from 'nsh'
import { TEXT_SIZE } from './textSize'
import { CopyButton } from './CopyButton'
import { Icon } from './Icon'
import { textTooltip } from './HelpTip'
import { IconButton } from './IconButton'
import { Swap } from './motion'
import { uiText } from '../text'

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
  hoverCopy?: boolean
  truncate?: boolean
  textClass?: string
  testID?: string
  copyTestID?: string
}

export function RevealableValue(props: RevealableValueProps) {
  return (
    <View class="group shrink min-w-0 flex-row items-center gap-1">
      <Swap value={props.masked} class="shrink min-w-0">
        <Text testID={props.testID} class={`tabular-nums ${props.textClass ?? `${TEXT_SIZE.small} text-foreground`}`}
          classList={{ truncate: props.masked || props.truncate === true }}
          tooltip={props.truncate ? textTooltip(props.value) : undefined}
          accessibilityLabel={props.masked ? `${props.value} ${uiText('ui.description.masked')}` : undefined}>
          {props.value || '--'}
        </Text>
      </Swap>
      <If when={props.onToggle} else={
        <If when={props.indicator}>
          <Icon name={props.loading ? 'loader' : props.masked ? 'eye-off' : 'eye'} size={12}
            color="text-tertiary" class={props.loading ? 'animate-spin' : undefined} />
        </If>
      }>
        {(toggle) => <IconButton size="2xs" icon={props.masked ? 'eye' : 'eye-off'} loading={props.loading}
          label={props.toggleLabel ?? uiText(props.masked ? 'ui.common.expand' : 'ui.common.collapse')} testID={props.testID ? `${props.testID}-reveal` : undefined} onPress={() => toggle()()} />}
      </If>
      <If when={props.copyable && !props.masked && !!props.value}>
        <CopyButton value={props.value} reveal={props.hoverCopy} testID={props.copyTestID} />
      </If>
    </View>
  )
}
