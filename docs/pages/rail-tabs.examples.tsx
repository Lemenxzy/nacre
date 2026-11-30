import { Text, View, signal } from 'nsh'
import { RailTabs, Swap, TouchNavigationBar, TouchTabBar, TEXT_SIZE, hairlineBottom } from 'nacre'
import type { RailTabItem } from 'nacre'
import { tx } from '../i18n'

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): RailTabItem<Panel>[] => [
  { value: 'member', label: tx('客户资料', 'Customer info', '顧客情報', '客戶資料'), shortLabel: tx('资料', 'Info', '顧客', '資料'), icon: 'user' },
  { value: 'copilot', label: tx('智能回答', 'AI answers', 'AI 回答', '智能回答'), shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: tx('服务小记', 'Service notes', '対応メモ', '服務小記'), shortLabel: tx('小记', 'Notes', 'メモ', '小記'), icon: 'pencil' },
  { value: 'quickReply', label: tx('快捷语', 'Quick replies', '定型文', '快捷語'), shortLabel: tx('快捷语', 'Replies', '定型文', '快捷語'), icon: 'zap' },
]

export function RailTabsUsage() {
  const panel = signal<Panel | null>('member')
  const current = () => panels().find((p) => p.value === panel())
  return (
    <View class="flex-row w-[440px] max-w-full h-[240px] rounded-lg border border-border overflow-hidden">
      <View class="flex-1 p-3 bg-card">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('会话区', 'Conversation', '会話エリア', '會話區')}</Text>
      </View>
      {/* 面板开合：RailTabs 在收起 / 打开前自己配好布局动画，面板宽度 0 ↔ 180 顺滑过去；面板之间切换用 Swap 换内容 */}
      <If when={current()}>
        {(item) => (
          <View testID="rail-tabs-usage-panel" class="w-[180px] p-3 border-l border-border bg-card overflow-hidden">
            <Swap value={item().value}>
              <Text testID="rail-tabs-usage-current" class="text-body font-medium text-foreground">{item().label}</Text>
            </Swap>
          </View>
        )}
      </If>
      <View class="w-[60px] items-center py-2 border-l border-border bg-background">
        <RailTabs
          testID="rail-tabs-usage"
          accessibilityLabel={tx('面板', 'Panels', 'パネル', '面板')}
          items={panels()}
          value={panel()}
          onChange={(value) => panel.set(value)}
          collapsible
        />
      </View>
    </View>
  )
}

export function RailTabsFixed() {
  const panel = signal<Panel | null>('copilot')
  return (
    <View class="flex-row flex-wrap items-start gap-6">
      <RailTabs
        testID="rail-tabs-fixed"
        accessibilityLabel={tx('面板（不可收起）', 'Panels (always open)', 'パネル（常に表示）', '面板（不可收起）')}
        items={panels()}
        value={panel()}
        onChange={(value) => panel.set(value)}
      />
      <RailTabs
        testID="rail-tabs-row"
        orientation="horizontal"
        accessibilityLabel={tx('面板（横排）', 'Panels (row)', 'パネル（横並び）', '面板（橫排）')}
        items={panels()}
        value={panel()}
        onChange={(value) => panel.set(value)}
      />
    </View>
  )
}

export function RailTabsTouchNavigation() {
  const tabs = () => [
    { value: 'chats', label: tx('会话', 'Chats', '会話', '會話'), icon: 'chat' as const },
    { value: 'me', label: tx('我的', 'Me', 'マイページ', '我的'), icon: 'user' as const },
  ]
  const page = signal('chats')
  // 一块缩小的手机屏：导航栏、内容区（plane）、底部标签栏，导航与标签栏同用 background 底
  return <View class="mx-4 rounded-xl overflow-hidden bg-background border border-border">
    <View class={hairlineBottom()}><TouchNavigationBar title={tabs().find((t) => t.value === page())!.label} /></View>
    <View class="h-24 bg-plane" />
    <TouchTabBar testID="demo-touch-tabs" tabs={tabs()} value={page()} onChange={(v) => page.set(v)} />
  </View>
}
