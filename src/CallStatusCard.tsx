import { Text, View } from 'nsh'
import { TEXT_SIZE } from './textSize'
import type { JSX, ViewRef } from 'nsh'
import { Card } from './Card'
import { Icon } from './Icon'
import type { ColorToken, IconRender } from './Icon'
import { Pill } from './Pill'
import { TRANSITION } from './motionTokens'

export type CallStatusCardProps = {
  phase: 'offline' | 'idle' | 'ringing' | 'connected'
  hotline: string
  /** 线路图标；默认电话听筒，图标是装饰，状态由卡内文案说明。 */
  icon?: IconRender
  /** 线路名右侧的坐席状态、拨号盘和开关。 */
  headerEnd?: JSX.Element
  /** 卡内放坐席、联系人、计时、操作和告警。 */
  children?: JSX.Element
  accessibilityLabel?: string
  viewRef?: (node: ViewRef) => void
  obscured?: boolean
  testID?: string
}

/** 侧栏热线卡：来电时短暂染底，接通后回到普通卡面，绿图标标记通话。 */
export function CallStatusCard(props: CallStatusCardProps) {
  const glyph = {
    size: 14,
    get color(): ColorToken { return props.phase === 'ringing' || props.phase === 'connected' ? 'success-text' : 'muted-foreground' },
  }
  return (
    <Card size="xs" tone={props.phase === 'ringing' ? 'success' : 'neutral'}
      viewRef={props.viewRef} accessibilityLabel={props.accessibilityLabel} testID={props.testID}
      class={TRANSITION.color} classList={{ 'opacity-0': props.obscured === true }}>
      <View class="h-7 flex-row items-center gap-1.5">
        {props.icon?.(glyph) ?? <Icon name="phone" size={glyph.size} color={glyph.color} />}
        <Pill label={props.hotline} />
        {props.headerEnd}
      </View>
      {props.children}
    </Card>
  )
}

export type CallPanelHeaderProps = {
  title: string
  subtitle?: string
  meta?: string
  icon?: IconRender
  actions?: JSX.Element
  testID?: string
  subtitleTestID?: string
}

/** 来电或拨号面板的表头：沿用浮层表面，用分隔线区分内容。 */
export function CallPanelHeader(props: CallPanelHeaderProps) {
  return (
    <View testID={props.testID} class={`flex-row items-center gap-2 border-b border-border ${props.actions ? 'h-12 pl-4 pr-2' : 'h-10 px-4'}`}>
      {props.icon?.({ size: 14, color: 'success-text' })}
      <View class="flex-1 min-w-0">
        <Text class={`truncate ${TEXT_SIZE.body} font-medium text-popover-foreground`}>{props.title}</Text>
        <If when={props.subtitle}>{(subtitle) => <Text testID={props.subtitleTestID} class={`truncate ${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>{subtitle()}</Text>}</If>
      </View>
      <If when={props.meta}>{(meta) => <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`}>{meta()}</Text>}</If>
      {props.actions}
    </View>
  )
}
