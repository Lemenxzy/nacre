import { Text, View, safeArea, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Badge } from '../Badge'
import { Icon } from '../Icon'
import type { IconName } from '../Icon'
import { FOCUS_RING_INSET } from '../motion'
import { TRANSITION } from '../motionTokens'
import { hairlineTop } from './list'

export type TouchActionProps = {
  label: string
  onPress: () => void
  testID?: string
  disabled?: boolean
  expanded?: boolean
  children: JSX.Element
}

/**
 * 工具栏和输入区共用的触控操作：点击区 48pt，按下底与焦点环只包住图形（内层 36 高的圆角块），不铺满点击区——
 * 反馈的大小跟看得见的东西走，命中区再大也是看不见的（component-standard §15 D4，同 iOS 导航栏按钮）。
 */
export function TouchAction(props: TouchActionProps) {
  return (
    <View role="button" testID={props.testID} accessibilityLabel={props.label}
      accessibilityState={{ disabled: !!props.disabled, ...(props.expanded === undefined ? {} : { expanded: props.expanded }) }}
      disabled={props.disabled} onPress={props.onPress}
      class="group min-w-12 min-h-12 items-center justify-center disabled:opacity-40">
      <View class={`max-w-full min-w-9 min-h-9 px-1 rounded-full items-center justify-center ${TRANSITION.state} group-active:bg-highlight group-focus-visible:ring-[1.5px] group-focus-visible:ring-ring`}>
        {props.children}
      </View>
    </View>
  )
}

export type TouchNavigationAction = {
  label: string
  onPress: () => void
  testID?: string
  disabled?: boolean
  primary?: boolean
  back?: boolean
}

function NavigationAction(props: { action?: TouchNavigationAction; onWidth: (width: number) => void }) {
  return (
    <View class="max-w-[32%] shrink-0" onLayout={(e) => props.onWidth(e.bounds.size.width)}>
      <If when={props.action}>
        {(action) => (
          <TouchAction label={action().label} onPress={() => action().onPress()} disabled={action().disabled} testID={action().testID}>
            <If when={action().back} else={
              <Text class="max-w-full px-2 truncate text-m-body" classList={{
                'font-semibold text-brand-text': !!action().primary,
                'text-foreground': !action().primary,
              }}>{action().label}</Text>
            }>
              <Icon name="chevron-left" size={22} color="brand-text" />
            </If>
          </TouchAction>
        )}
      </If>
    </View>
  )
}

export function TouchNavigationBar(props: { title: string; left?: TouchNavigationAction; right?: TouchNavigationAction; testID?: string }) {
  const left = signal(0)
  const right = signal(0)
  const inset = () => 12 + Math.max(left(), right())
  return (
    // iOS UINavigationBar 的 44 高（Ionic iOS、Konsta iOS 同值）；两侧操作仍是 48 的点击区，上下各溢出 2 不影响排版
    <View testID={props.testID} class="relative h-11 px-1 flex-row items-center justify-between">
      <NavigationAction action={props.left} onWidth={(width) => left.set(width)} />
      <View class="absolute top-0 bottom-0 justify-center" style={{ left: inset(), right: inset(), pointerEvents: 'none' }}>
        <Text role="header" accessibilityLabel={props.title} class="truncate text-center text-[17px] leading-6 font-semibold text-foreground">{props.title}</Text>
      </View>
      <NavigationAction action={props.right} onWidth={(width) => right.set(width)} />
    </View>
  )
}

export type TouchTab<V extends string> = {
  value: V
  label: string
  icon: IconName
  count?: number
  testID?: string
  badgeTestID?: string
}

/** 一级目的地；底部安全区和未读角标归导航条。 */
export function TouchTabBar<V extends string>(props: {
  value: V
  tabs: readonly TouchTab<V>[]
  onChange: (value: V) => void
  testID?: string
}) {
  return (
    <View testID={props.testID} role="tablist" class={`flex-row ${hairlineTop()} bg-background`} style={{ paddingBottom: safeArea().bottom }}>
      <Each of={props.tabs} key={(item) => item.value}>
        {(item) => {
          const selected = () => item().value === props.value
          return (
            <View role="tab" testID={item().testID} accessibilityLabel={item().label}
              accessibilityState={{ selected: selected() }} onPress={() => props.onChange(item().value)}
              class={`flex-1 min-w-0 h-[49px] items-center justify-center gap-0.5 ${FOCUS_RING_INSET} ${TRANSITION.state} active:bg-highlight`}>
              <View class="relative">
                <Icon name={item().icon} size={25} color={selected() ? 'brand-text' : 'muted-foreground'} />
                <If when={item().count !== undefined}>
                  <View class="absolute -top-1 left-4"><Badge testID={item().badgeTestID} count={item().count ?? 0} /></View>
                </If>
              </View>
              {/* 标签 11 / 500（iOS 标签栏 10–11 medium、Material 12 medium）：选中只换颜色，字重两态一致，切换时不跳宽 */}
              <Text class="text-[11px] leading-[13px] font-medium truncate" classList={{ 'text-brand-text': selected(), 'text-muted-foreground': !selected() }}>{item().label}</Text>
            </View>
          )
        }}
      </Each>
    </View>
  )
}
