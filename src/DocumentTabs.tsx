import { Text, View, computed, platform, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Tab, Tabs } from 'nsh/base'
import { DropdownMenu } from './DropdownMenu'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { IconButton } from './IconButton'
import { textTooltip } from './HelpTip'
import { FOCUS_RING_COMPACT, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE } from './textSize'
import { uiText } from '../text'

export type DocumentTabsProps<T extends string> = {
  variant: 'document'
  /** 固定首页排第一，不提供 closeLabel。其余页签可显示编号等短后缀，description 用作完整提示与读屏名。 */
  items: readonly { value: T; label: string; icon?: IconName; suffix?: string; description?: string; closeLabel?: string }[]
  value: T
  onChange: (value: T) => void
  /** 只报告目标，不选中它。由调用方决定是否关闭和下一项。 */
  onClose: (value: T) => void
  accessibilityLabel: string
  testID?: string
  class?: string
}

const MIN_WIDTH = 136
const MAX_WIDTH = 192
const MORE_WIDTH = 36
const ICON_WIDTH = 40

/** 文档页签按打开顺序排列，窄窗保留首页和当前文档。页签与关闭按钮并列，关闭后台文档不会触发选中。 */
export function DocumentTabs<T extends string>(props: DocumentTabsProps<T>) {
  const room = signal(0)
  const homeWidth = signal(0)
  const id = (key: string) => props.testID ? `${props.testID}-${key}` : undefined
  const compact = () => room() < 520 && !!props.items[0]?.icon
  const layout = computed(() => {
    const items = props.items
    const home = items[0] && !items[0].closeLabel ? items[0] : undefined
    const pages = home ? items.slice(1) : items
    // 首页按翻译后的实际宽度占位，只有纯图标模式定宽。
    const fixed = home ? compact() ? ICON_WIDTH : homeWidth() : 0
    const space = Math.max(0, room() - fixed)
    const overflow = pages.length * MIN_WIDTH > space
    const available = overflow ? Math.max(0, space - MORE_WIDTH) : space
    const count = overflow ? Math.max(1, Math.floor(available / MIN_WIDTH)) : pages.length
    const end = Math.max(count, pages.findIndex((p) => p.value === props.value) + 1)
    const start = end - count
    const shown = pages.slice(start, end)
    const hidden = [...pages.slice(0, start), ...pages.slice(end)]
    const width = Math.min(MAX_WIDTH, Math.floor(available / Math.max(shown.length, 1)))
    return { visible: home ? [home, ...shown] : shown, hidden, width, home: home?.value }
  })
  return (
    <View class={`shrink-0 h-10 bg-muted px-2 pt-1.5 ${props.class ?? ''}`} testID={id('bar')}>
      <View class="absolute bottom-0 inset-x-0 h-px bg-border" />
      <View class="flex-1 min-w-0 flex-row items-center overflow-hidden" onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
        <Tabs testID={props.testID} orientation="horizontal" accessibilityLabel={props.accessibilityLabel}
          class="flex-1 min-w-0 h-full flex-row" indicatorClass="hidden">
          <Each of={layout().visible} key={(item) => item.value}>
            {(item) => {
              let tab: ViewRef | undefined
              const active = () => props.value === item().value
              const home = () => layout().home === item().value
              const title = () => item().description ?? item().label
              return (
                <View class={`shrink-0 flex-row items-center h-full rounded-t-lg ${TRANSITION.color}`}
                  classList={{ 'bg-background': active(), 'hover:bg-hover-tint': !active() }}
                  onLayout={(e) => {
                    if (home() && !compact()) homeWidth.set(Math.ceil(e.bounds.size.width))
                  }}
                  style={home() ? compact() ? { width: ICON_WIDTH } : { maxWidth: MAX_WIDTH } : { width: layout().width }}>
                  <Tab testID={id(item().value)} selected={active()} accessibilityLabel={title()}
                    ref={(node) => { tab = node }}
                    tooltip={textTooltip(title())} onPress={() => {
                      if (platform.desktop) tab?.focus()
                      if (!active()) props.onChange(item().value)
                    }}
                    class={`min-w-0 h-full flex-row items-center gap-1.5 rounded-t-lg ${POINTER} ${FOCUS_RING_COMPACT}`}
                    classList={{ 'flex-1 justify-center': home() && compact(), 'shrink px-3': home() && !compact(), 'flex-1 pl-3 pr-1': !home() }}>
                    <If when={item().icon}>{(icon) => <Icon name={icon()} size={14} color={active() ? 'foreground' : 'muted-foreground'} />}</If>
                    <If when={!home() || !compact()}>
                      <Text class={`truncate shrink min-w-0 font-medium ${TEXT_SIZE.body}`}
                        classList={{ 'text-foreground': active(), 'text-muted-foreground': !active() }}>{item().label}</Text>
                    </If>
                    <If when={item().suffix}>
                      <Text class={`shrink-0 tabular-nums text-muted-foreground ${TEXT_SIZE.caption}`}>{item().suffix}</Text>
                    </If>
                  </Tab>
                  <If when={item().closeLabel}>
                    {(label) => <IconButton size="xs" class="mr-1" icon="close" label={label()} testID={id(`${item().value}-close`)}
                      focusable={active()} onPress={() => props.onClose(item().value)} />}
                  </If>
                  <If when={!active()}>
                    <View class="absolute right-0 h-4 w-px bg-border" style={{ pointerEvents: 'none' }} />
                  </If>
                </View>
              )
            }}
          </Each>
        </Tabs>
        <If when={layout().hidden.length}>
          <DropdownMenu align="end"
            items={() => layout().hidden.map((item) => ({ label: item.description ?? item.label, onSelect: () => props.onChange(item.value) }))}
            trigger={(open) => <IconButton icon="chevron-down" testID={id('more')} expanded={open()} label={uiText('ui.tabs.more')} />} />
        </If>
      </View>
    </View>
  )
}
