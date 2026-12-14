import { Text, View } from 'nsh'
import { controlHeight, controlPadding, themedRadius } from './controlMetrics'
import { TEXT_SIZE } from './textSize'
import type { ViewRef } from 'nsh'
import { textTooltip } from './HelpTip'
import { FOCUS_RING_COMPACT } from './motion'

export type TooltipLabelProps = {
  label: string
  tooltip: string
  placement?: 'top' | 'bottom'
  /** sm 适配 20pt 的紧凑元信息行。 */
  size?: 'sm' | 'md'
  shortcut?: string
  /** 把键盘焦点交给这段文字时，聚焦提示本身。 */
  viewRef?: (node: ViewRef) => void
  testID?: string
}

/** 可聚焦的独立说明文字。焦点环和提示锚定外框，文字与边缘保留间距。 */
export function TooltipLabel(props: TooltipLabelProps) {
  const size = () => props.size ?? 'md'
  return (
    <View testID={props.testID} ref={(node) => props.viewRef?.(node)} focusable role="text" accessibilityLabel={props.label}
      accessibilityDescription={[props.tooltip === props.label ? undefined : props.tooltip, props.shortcut].filter(Boolean).join(' ') || undefined}
      style={{ minHeight: controlHeight(size(), size() === 'sm' ? 20 : 24), paddingHorizontal: controlPadding(size(), size() === 'sm' ? 6 : 8), borderRadius: themedRadius(8, size()) }}
      class={`shrink-0 justify-center ${props.size === 'sm' ? 'py-0.5' : 'py-1'} ${FOCUS_RING_COMPACT}`}
      tooltip={textTooltip(props.tooltip, props.placement, props.shortcut)}>
      <Text testID={props.testID ? `${props.testID}-label` : undefined} class={`${TEXT_SIZE.small} leading-4 text-muted-foreground tabular-nums`}>{props.label}</Text>
    </View>
  )
}
