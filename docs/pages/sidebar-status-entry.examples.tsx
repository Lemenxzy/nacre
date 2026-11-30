import { Text, View, signal } from 'nsh'
import { IconButton, PresenceDot, SidebarStatusEntry, TEXT_SIZE } from 'nacre'
import { tx } from '../i18n'

export function SidebarStatusEntryUsage() {
  const open = signal(false)
  const online = signal(false)
  const title = () => tx('电话', 'Phone', '電話', '電話')
  const status = () => (online() ? tx('香港热线 · 在线', 'HK line · Online', '香港回線 · オンライン', '香港熱線 · 在線') : tx('离线', 'Offline', 'オフライン', '離線'))
  return (
    <View class="w-[240px] p-2 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status"
        title={title()}
        label={`${title()} · ${status()}`}
        icon="headset"
        collapsed={false}
        trailing={() => <Text class={`truncate ${TEXT_SIZE.small} text-muted-foreground`}>{status()}</Text>}
        overlay={(inMenu) => <If when={online()}><PresenceDot ring kind="online" label={status()} testID={inMenu ? undefined : 'sidebar-status-dot'} /></If>}
        action={<IconButton testID="sidebar-status-action" size="xs" surface="chrome" icon="phone" label={tx('拨号', 'Dial', 'ダイヤル', '撥號')} onPress={() => {}} />}
        onPress={() => open.set(true)}
        menu={{
          open: open(),
          onClose: () => open.set(false),
          testID: 'sidebar-status-menu',
          closeTestID: 'sidebar-status-close',
          items: [
            { label: tx('香港热线', 'HK line', '香港回線', '香港熱線'), checked: online(), keepOpen: true, onSelect: () => online.set(!online()) },
            { type: 'separator' },
            { label: tx('拨号…', 'Dial…', 'ダイヤル…', '撥號…'), shortcut: '⌃⌘N', disabled: !online(), onSelect: () => {} },
          ],
        }}
      />
    </View>
  )
}

export function SidebarStatusEntryCollapsed() {
  const open = signal(false)
  const title = () => tx('电话', 'Phone', '電話', '電話')
  const status = () => tx('小休', 'Break', '休憩', '小休')
  return (
    <View class="flex-row gap-3 p-2 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status-collapsed"
        title={title()}
        label={`${title()} · ${status()}`}
        icon="headset"
        collapsed
        trailing={() => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{status()}</Text>}
        overlay={() => <PresenceDot ring kind="break" label={status()} />}
        onPress={() => open.set(true)}
        menu={{ open: open(), onClose: () => open.set(false), items: [{ label: tx('香港热线', 'HK line', '香港回線', '香港熱線'), checked: true, keepOpen: true, onSelect: () => {} }] }}
      />
      <SidebarStatusEntry
        title={title()}
        label={tx('电话 · 通话中 02:31', 'Phone · In call 02:31', '電話 · 通話中 02:31', '電話 · 通話中 02:31')}
        icon="headset"
        collapsed
        leading={<Text class={`${TEXT_SIZE.caption} tabular-nums text-sidebar-foreground`}>02:31</Text>}
        onPress={() => {}}
      />
    </View>
  )
}
