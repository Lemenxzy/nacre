import { Text, View, signal, token } from 'nsh'
import { IconButton, MenuContent, Popover, TEXT_SIZE } from 'nacre'
import { tx } from '../i18n'

const APPEARANCES = [
  { value: 'system', icon: 'monitor', label: () => tx('跟随系统', 'System', 'システムに合わせる', '跟隨系統') },
  { value: 'light', icon: 'sun', label: () => tx('浅色', 'Light', 'ライト', '淺色') },
  { value: 'dark', icon: 'moon', label: () => tx('深色', 'Dark', 'ダーク', '深色') },
] as const

export function MenuContentUsage() {
  const open = signal(false)
  const last = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <Popover
        open={open()}
        onOpenChange={(next) => open.set(next)}
        flush
        trigger={({ open, ref }) => (
          <IconButton testID="demo-menuc-trigger" icon="more" label={tx('更多操作', 'More actions', 'その他の操作', '更多操作')} pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
        )}
      >
        <MenuContent
          testID="demo-menuc"
          width={220}
          onClose={() => open.set(false)}
          onSelect={(item) => last.set(item.label ?? '')}
          entries={[
            { type: 'heading', label: tx('会话', 'Chat', 'チャット', '會話') },
            { label: tx('标记待处理', 'Mark as pending', '保留にする', '標記待處理'), icon: 'history', shortcut: '⌘P' },
            { label: tx('转接', 'Transfer', '転送', '轉接'), icon: 'reply' },
            { label: tx('导出记录', 'Export history', '履歴をエクスポート', '匯出記錄'), icon: 'download', disabled: true },
            { type: 'separator' },
            { label: tx('结束会话', 'End chat', 'チャットを終了', '結束會話'), icon: 'close', destructive: true },
          ]}
        />
      </Popover>
      <Text testID="demo-menuc-last" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次选择：', 'Last chosen: ', '前回の選択：', '上次選擇：')}${last() || '—'}`}</Text>
    </View>
  )
}

export function MenuContentCheckable() {
  const open = signal(false)
  const appearance = signal<string>('system')
  const skin = signal<string>('teal')
  const icon = () => APPEARANCES.find((a) => a.value === appearance())?.icon ?? 'monitor'
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="start"
      flush
      trigger={({ open, ref }) => (
        <IconButton testID="demo-menuc-theme-trigger" icon={icon()} label={tx('外观', 'Appearance', '外観', '外觀')} pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-theme"
        width={220}
        closeOnSelect={false}
        entries={[
          ...APPEARANCES.map((a) => ({ label: a.label(), icon: a.icon, checked: appearance() === a.value, onSelect: () => appearance.set(a.value) })),
          { type: 'separator' },
          { type: 'heading', label: tx('主题色', 'Accent', 'アクセント', '主題色') },
          { label: tx('长桥青', 'Longbridge teal', 'Longbridge ティール', '長橋青'), swatch: token('brand') as string, checked: skin() === 'teal', onSelect: () => skin.set('teal') },
          { label: tx('中性', 'Neutral', 'ニュートラル', '中性'), swatch: token('foreground') as string, checked: skin() === 'neutral', onSelect: () => skin.set('neutral') },
        ]}
      />
    </Popover>
  )
}

export function MenuContentValue() {
  const open = signal(false)
  const sort = signal('latest')
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="start"
      flush
      trigger={({ open, ref }) => (
        <IconButton testID="demo-menuc-sort-trigger" icon="filter" label={tx('排序', 'Sort', '並べ替え', '排序')} pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-sort"
        width={200}
        value={sort()}
        onSelect={(item) => item.value && sort.set(item.value)}
        onClose={() => open.set(false)}
        entries={[
          { label: tx('最新消息在前', 'Newest first', '新しい順', '最新訊息在前'), value: 'latest' },
          { label: tx('等待最久在前', 'Longest wait first', '待ち時間の長い順', '等待最久在前'), value: 'waiting' },
          { label: tx('未读在前', 'Unread first', '未読を先に', '未讀在前'), value: 'unread' },
        ]}
      />
    </Popover>
  )
}
