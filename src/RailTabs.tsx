import { Tab, Tabs } from 'nsh/base'
import { Image, Text, platform, token } from 'nsh'
import type { ImageAsset, ViewRef } from 'nsh'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { textTooltip } from './HelpTip'
import { FOCUS_RING_COMPACT, animateLayout, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE } from './textSize'

/** 一格：宽 52、高 46（图标 18 + 间距 3 + caption 行高 14，上下各留 5）；放在 60 宽的栏里两侧各留 4 */
export const RAIL_TAB_WIDTH = 52
export const RAIL_TAB_HEIGHT = 46
const ICON_SIZE = 18
/** 短名的最大宽：格宽减两侧 2，超出才截断（四语短名都在 48 以内） */
const LABEL_MAX = RAIL_TAB_WIDTH - 4

/** `label` 是全称（读屏名、悬停提示），`shortLabel` 是图标下面那两三个字；`icon` 可以是图标名或应用自己的 SVG 资源（按 token 着色） */
export type RailTabItem<T extends string> = { value: T; label: string; shortLabel: string; icon: IconName | ImageAsset }

export type RailTabsProps<T extends string> = {
  /** 各项，按显示顺序；增减项（会话里多出「上下文」）时当前值由调用方决定落到哪一项 */
  items: readonly RailTabItem<T>[]
  /** 当前打开的面板；null 表示面板收起（没有选中项，栏本身仍在） */
  value: T | null
  /** 选中另一项时给它的值；`collapsible` 时再点当前项给 null */
  onChange: (value: T | null) => void
  /** 再点当前项收起面板（Xcode 检查器、VS Code 活动栏同样）；默认 false：再点不变 */
  collapsible?: boolean
  /** 默认 vertical（↑↓ 走）；horizontal 时排成一行、←→ 走 */
  orientation?: 'vertical' | 'horizontal'
  /** 整组的读屏名（「面板」） */
  accessibilityLabel?: string
  /** 整组的 testID；每项默认 `${testID}-${value}` */
  testID?: string
  /** 每项的 testID，给了就不用默认规则（兼容应用里已有的 testID） */
  itemTestID?: (value: T) => string
}

/**
 * 竖向图标页签：右栏最外侧切面板的那一列（Xcode 检查器、Zendesk 上下文栏）。每格图标 + 两三个字的短名，不用悬停也知道是哪个面板；
 * 悬停提示与读屏名是全称。当前项用 selected-tint 底、图标换 selection-indicator（Xcode 检查器同样给图标上强调色）、短名换前景色，
 * 不改字重；其余项图标与短名都是次要色，悬停 hover-tint、按下 selected-tint。面板收起时没有当前项。
 * 整组是一个 nsh/base Tabs（页签语义）：一个 Tab 停点，↑↓（横排 ←→）在项之间走并直接切过去，Home / End 到首尾。
 */
export function RailTabs<T extends string>(props: RailTabsProps<T>) {
  const vertical = () => (props.orientation ?? 'vertical') === 'vertical'
  // 面板从收起到打开、或再点当前项收起：栏宽会变，先配好下一次布局动画（glide 弹簧，同侧栏开合），调用方不用自己记得配（component-standard §15 D8）；
  // 面板之间切换宽度不变，不配（内容换由调用方 Swap）
  const press = (value: T) => {
    if (props.value !== value) {
      if (props.value === null || props.value === undefined) animateLayout('spatial')
      props.onChange(value)
    } else if (props.collapsible) {
      animateLayout('spatial')
      props.onChange(null)
    }
  }
  const testIDOf = (value: T) => (props.itemTestID ? props.itemTestID(value) : props.testID ? `${props.testID}-${value}` : undefined)
  return (
    <Tabs
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      orientation={props.orientation ?? 'vertical'}
      class="items-center gap-1"
      classList={{ 'flex-col': vertical(), 'flex-row': !vertical() }}
    >
      <Each of={props.items} key={(item) => item.value}>
        {(item) => {
          let tab: ViewRef | undefined
          const selected = () => props.value === item().value
          const color = () => (selected() ? 'selection-indicator' : 'muted-foreground')
          return (
            <Tab
              ref={(node) => (tab = node)}
              testID={testIDOf(item().value)}
              selected={selected()}
              accessibilityLabel={item().label}
              tooltip={textTooltip(item().label)}
              onPress={() => {
                if (platform.desktop) tab?.focus()
                press(item().value)
              }}
              // scale-allow: 图标与两字标签的光学间距，落在 2 与 4 之间
              class={`rounded-lg items-center justify-center gap-[3px] ${TRANSITION.color} ${FOCUS_RING_COMPACT} ${POINTER}`}
              classList={{ 'bg-selected-tint': selected(), 'hover:bg-hover-tint active:bg-selected-tint': !selected() }}
              style={{ width: RAIL_TAB_WIDTH, height: RAIL_TAB_HEIGHT }}
            >
              <If
                when={typeof item().icon === 'string' ? (item().icon as IconName) : undefined}
                else={<Image src={item().icon as ImageAsset} style={{ width: ICON_SIZE, height: ICON_SIZE, tintColor: token(color()) }} />}
              >
                {(name) => <Icon name={name()} size={ICON_SIZE} color={color()} />}
              </If>
              <Text class={`truncate ${TEXT_SIZE.caption}`} classList={{ 'text-foreground': selected(), 'text-muted-foreground': !selected() }} style={{ maxWidth: LABEL_MAX }}>
                {item().shortLabel}
              </Text>
            </Tab>
          )
        }}
      </Each>
    </Tabs>
  )
}
