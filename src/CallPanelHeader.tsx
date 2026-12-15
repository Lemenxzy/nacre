import { Text, View } from 'nsh'
import { TEXT_SIZE, TOUCH } from './textSize'
import type { JSX } from 'nsh'
import type { IconRender } from './Icon'
import { present, slot } from './slot'

export type CallPanelHeaderProps = {
  title: string
  subtitle?: string
  meta?: string
  icon?: IconRender
  actions?: JSX.Element
  testID?: string
  subtitleTestID?: string
}

/** 来电或拨号面板的表头：沿用浮层表面，用分隔线区分内容。桌面定高 48（有操作）/ 40；手机字阶更大，两行字放不进，改成至少这个高、按内容撑高并上下各留 6。 */
export function CallPanelHeader(props: CallPanelHeaderProps) {
  const actions = slot(() => props.actions)
  return (
    <View testID={props.testID} class={`flex-row items-center gap-2 border-b border-border ${present(actions()) ? 'pl-4 pr-2' : 'px-4'} ${TOUCH ? (present(actions()) ? 'min-h-12 py-1.5' : 'min-h-10 py-1.5') : present(actions()) ? 'h-12' : 'h-10'}`}>
      {props.icon?.({ size: 14, color: 'success-text' })}
      <View class="flex-1 min-w-0">
        <Text class={`truncate ${TEXT_SIZE.body} font-medium text-popover-foreground`}>{props.title}</Text>
        <If when={props.subtitle}>{(subtitle) => <Text testID={props.subtitleTestID} class={`truncate ${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>{subtitle()}</Text>}</If>
      </View>
      <If when={props.meta}>{(meta) => <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`}>{meta()}</Text>}</If>
      {actions() as JSX.Element}
    </View>
  )
}
