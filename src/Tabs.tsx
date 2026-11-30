import { Tab, Tabs as TabList } from 'nsh/base'
import { Text, View, computed, signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { DropdownMenu } from './DropdownMenu'
import { Icon } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { uiText } from '../text'
import { TouchTabs } from './touch/Tabs'

/** count：跟在名称后的计数，等宽数字、次要色 */
export type TabItem<T extends string> = { value: T; label: string; count?: string; disabled?: boolean }

export type TabsProps<T extends string> = {
  items: readonly TabItem<T>[]
  /** 当前项（受控） */
  value: T
  /** 选中另一项时调用；项的 testID 是 `${testID}-${value}`，「更多」是 `${testID}-more` */
  onChange: (value: T) => void
  /** sm：栏高 40、项 28、字 small（默认）；md：栏高 44、项 32、字 body */
  size?: 'sm' | 'md'
  /** 整组的读屏名（「客户资料分区」） */
  accessibilityLabel?: string
  testID?: string
  /** 栏尾的操作（这一块的刷新这类），排在「更多」之后、不参与溢出计算 */
  trailing?: JSX.Element
  /** 根节点的布局逃生口（左右内边距、外边距）；底部分隔线总是撑满根节点 */
  class?: string
}

const GAP = 4

/** 放得下的项：按顺序装，装不下时给「更多」留位；当前项被挤掉时换到可见的最后一位。宽度没量全时先全放，量完再收 */
function fit<T extends string>(items: readonly TabItem<T>[], current: T, widths: ReadonlyMap<T, number>, room: number, moreWidth: number): T[] {
  const all = items.map((i) => i.value)
  if (room <= 0 || items.some((i) => widths.get(i.value) === undefined)) return all
  const width = (v: T) => (widths.get(v) ?? 0) + GAP
  if (all.reduce((sum, v) => sum + width(v), 0) - GAP <= room) return all
  const budget = room - moreWidth + GAP
  const picked: T[] = []
  let used = 0
  for (const v of all) {
    if (used + width(v) > budget) break
    picked.push(v)
    used += width(v)
  }
  if (all.includes(current) && !picked.includes(current)) {
    while (picked.length > 0 && used + width(current) > budget) used -= width(picked.pop() as T)
    picked.push(current)
  }
  return picked
}

/**
 * 下划线页签（GitHub Primer UnderlineNav）：切一块区域里的几个大分区。当前项前景色 + 底部 2pt `brand-strong` 指示条（非文本指示 ≥ 3:1，
 * 切换时由 nsh/base Tabs 原生滑过去），其余次要色；悬停 hover-tint 底，字重不变。放不下的项收进末尾「更多 ⌄」菜单，
 * 当前项落在溢出里时换到可见的最后一位；不横向滚动。整组一个 Tab 停点，← → 在可见项间走并直接切过去，Home / End 到首尾
 */
export function Tabs<T extends string>(props: TabsProps<T>) {
  // 手机：横向滚动、3pt 品牌色指示条（touch/Tabs.tsx）
  if (TOUCH) return TouchTabs(props)
  const size = () => props.size ?? 'sm'
  const widths = signal<ReadonlyMap<T, number>>(new Map())
  const room = signal(0)
  const moreWidth = signal(64)
  const measure = (value: T, width: number) => {
    if (width <= 0 || untracked(widths).get(value) === width) return
    widths.update((map) => new Map(map).set(value, width))
  }
  const visible = computed(() => new Set(fit(props.items, props.value, widths(), room(), moreWidth())))
  const shown = () => props.items.filter((i) => visible().has(i.value))
  const hidden = () => props.items.filter((i) => !visible().has(i.value))
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  return (
    <View
      testID={props.testID ? `${props.testID}-bar` : undefined}
      class={`flex-row items-center border-b border-border ${props.class ?? ''}`}
      classList={{ 'h-10': !TOUCH && size() === 'sm', 'h-11': TOUCH || size() === 'md' }}
    >
      <View class="flex-1 min-w-0 h-full flex-row items-center" onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
        <View class="flex-1 min-w-0 h-full flex-row items-center overflow-hidden">
          <TabList orientation="horizontal" testID={props.testID} accessibilityLabel={props.accessibilityLabel} class="h-full flex-row items-center gap-1" indicatorClass="bottom-0 h-0.5 mx-2 rounded-full bg-brand-strong">
            <Each of={shown()} key={(item) => item.value}>
              {(item) => {
                const selected = () => props.value === item().value
                return (
                  <Tab
                    testID={id(item().value)}
                    selected={selected()}
                    disabled={item().disabled}
                    accessibilityLabel={item().count === undefined ? undefined : `${item().label} ${item().count}`}
                    onPress={() => {
                      if (!selected()) props.onChange(item().value)
                    }}
                    onLayout={(e) => measure(item().value, e.bounds.size.width)}
                    class={`group shrink-0 flex-row items-center gap-1.5 px-2 rounded-(--r-control-sm) disabled:opacity-40 ${TRANSITION.color} ${FOCUS_RING} ${POINTER}`}
                    classList={{
                      'min-h-11 min-w-11': TOUCH, 'h-(--control-h-sm)': !TOUCH && size() === 'sm',
                      'h-(--control-h-md)': !TOUCH && size() === 'md',
                      'hover:bg-hover-tint active:bg-selected-tint': !selected() && item().disabled !== true,
                    }}
                  >
                    <Text
                      class={`font-medium ${TRANSITION.color}`}
                      classList={{ [TEXT_SIZE.small]: size() === 'sm', [TEXT_SIZE.body]: size() === 'md', 'text-foreground': selected(), 'text-muted-foreground group-hover:text-foreground': !selected() }}
                    >
                      {item().label}
                    </Text>
                    <If when={item().count}>{(count) => <Text class="text-caption tabular-nums text-muted-foreground">{count()}</Text>}</If>
                  </Tab>
                )
              }}
            </Each>
          </TabList>
        </View>
        <If when={hidden().length > 0}>
          <View class="shrink-0 pl-1" onLayout={(e) => moreWidth.set(Math.ceil(e.bounds.size.width))}>
            <DropdownMenu
              align="end"
              items={() => hidden().map((item) => ({ label: item.label, disabled: item.disabled, onSelect: () => props.onChange(item.value) }))}
              trigger={(open) => (
                <View
                  role="button"
                  testID={id('more')}
                  accessibilityLabel={uiText('ui.tabs.more')}
                  accessibilityState={{ expanded: open() }}
                  class={`group flex-row items-center gap-1 px-2 rounded-(--r-control-sm) ${TRANSITION.color} active:bg-selected-tint ${FOCUS_RING} ${POINTER}`}
                  classList={{ 'min-h-11 min-w-11': TOUCH, 'h-(--control-h-sm)': !TOUCH && size() === 'sm', 'h-(--control-h-md)': !TOUCH && size() === 'md', 'bg-selected-tint': open(), 'hover:bg-hover-tint': !open() }}
                >
                  <Text class="font-medium text-muted-foreground group-hover:text-foreground" classList={{ [TEXT_SIZE.small]: size() === 'sm', [TEXT_SIZE.body]: size() === 'md' }}>
                    {uiText('ui.tabs.more')}
                  </Text>
                  <Icon name="chevron-down" size={12} color="muted-foreground" />
                </View>
              )}
            />
          </View>
        </If>
      </View>
      <If when={props.trailing}>
        <View class="shrink-0 pl-2 flex-row items-center gap-2">{props.trailing}</View>
      </If>
    </View>
  )
}
