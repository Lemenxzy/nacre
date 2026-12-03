import { Text, View, signal } from 'nsh'
import { TabPanel, Tabs, TextField, TEXT_SIZE, TOUCH } from 'nacre'
import type { TabItem } from 'nacre'
import { tx } from '../i18n'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: tx('客户资料', 'Profile', '顧客情報', '客戶資料') },
  { value: 'assets', label: tx('资产', 'Assets', '資産', '資產') },
  { value: 'trading', label: tx('交易流水', 'Trading', '取引履歴', '交易流水') },
  { value: 'access', label: tx('账户与权限', 'Accounts', '口座と権限', '賬戶與權限') },
  { value: 'marketing', label: tx('营销', 'Marketing', 'マーケティング', '營銷') },
  { value: 'service', label: tx('服务', 'Service', 'サービス', '服務') },
]

export function TabsUsage() {
  const section = signal<Section>('profile')
  return (
    <View class="rounded-lg border border-border overflow-hidden bg-card">
      <Tabs
        testID="tabs-usage"
        accessibilityLabel={tx('客户资料分区', 'Customer sections', '顧客のセクション', '客戶資料分區')}
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-usage-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}

export function TabsOverflow() {
  const section = signal<Section>('profile')
  return (
    <View class="w-60 rounded-lg border border-border bg-card">
      <Tabs
        testID="tabs-overflow"
        size="md"
        accessibilityLabel={tx('客户资料分区', 'Customer sections', '顧客のセクション', '客戶資料分區')}
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-overflow-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}

function NoteDraft() {
  const draft = signal('')
  return (
    <TextField
      testID="tabs-note-draft"
      accessibilityLabel={tx('备注草稿', 'Draft note', 'メモの下書き', '備註草稿')}
      placeholder={tx('写备注', 'Write a note', 'メモを書く', '寫備註')}
      value={draft()}
      onChange={(value) => draft.set(value)}
    />
  )
}

export function TabsWithPanels() {
  const active = signal<'profile' | 'note'>('profile')
  const items = () => [
    { value: 'profile' as const, label: tx('客户资料', 'Profile', '顧客情報', '客戶資料') },
    { value: 'note' as const, label: tx('备注', 'Notes', 'メモ', '備註') },
  ]
  return (
    <View class="rounded-lg border border-border bg-card">
      <Tabs
        testID="tabs-panels"
        accessibilityLabel={tx('客户资料分区', 'Customer sections', '顧客のセクション', '客戶資料分區')}
        items={items()}
        value={active()}
        onChange={(value) => active.set(value)}
        class="px-2"
      />
      <Each of={items()} key={(item) => item.value}>
        {(item) => (
          <TabPanel active={active() === item().value} accessibilityLabel={item().label} class="p-4">
            <If
              when={item().value === 'note'}
              else={<Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('林嘉怡', 'Casey Lin', '林 嘉怡', '林嘉怡')}</Text>}
            >
              <NoteDraft />
            </If>
          </TabPanel>
        )}
      </Each>
    </View>
  )
}
