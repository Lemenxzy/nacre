import { Text, View, signal, token } from 'nsh'
import { Button, Icon, TEXT_SIZE } from 'nacre'
import { tx } from '../i18n'

export function ButtonUsage() {
  const count = signal(0)
  return (
    <View class="flex-row items-center gap-2">
      <Button variant="primary" onPress={() => count.update((n) => n + 1)}>
        {tx('保存', 'Save', '保存', '儲存')}
      </Button>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{count()}</Text>
    </View>
  )
}

export function ButtonVariants() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="primary">{tx('主按钮', 'Primary', 'プライマリ', '主按鈕')}</Button>
      <Button variant="secondary">{tx('次按钮', 'Secondary', 'セカンダリ', '次按鈕')}</Button>
      <Button variant="outline">{tx('描边', 'Outline', 'アウトライン', '描邊')}</Button>
      <Button variant="ghost">{tx('幽灵', 'Ghost', 'ゴースト', '幽靈')}</Button>
      <Button variant="subtle">{tx('次要', 'Subtle', '控えめ', '次要')}</Button>
      <Button variant="destructive">{tx('删除', 'Delete', '削除', '刪除')}</Button>
      <Button variant="link">{tx('链接', 'Link', 'リンク', '連結')}</Button>
      <Button variant="accent" trailingIcon="chevron-right">{tx('全部', 'All', 'すべて', '全部')}</Button>
    </View>
  )
}

export function ButtonTones() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button tone="warning" icon="pencil">{tx('写小记 00:42', 'Write note 00:42', 'メモを書く 00:42', '寫小記 00:42')}</Button>
      <Button tone="destructive" variant="primary" size="md" icon="phone">{tx('挂断', 'Hang up', '切断', '掛斷')}</Button>
      <Button tone="destructive" icon="refresh">{tx('重新连接', 'Reconnect', '再接続', '重新連線')}</Button>
    </View>
  )
}

export function ButtonSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <Button size={size}>{`${size} ${Number(token(`control-h-${size}`))}`}</Button>
      ))}
    </View>
  )
}

export function ButtonWithIcon() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="primary" icon="plus">
        {tx('新增分类', 'New category', 'カテゴリを追加', '新增分類')}
      </Button>
      <Button variant="outline" icon="export" trailingIcon="chevron-down">
        {tx('导出', 'Export', 'エクスポート', '匯出')}
      </Button>
      <Button variant="secondary" icon="sparkles">
        {tx('AI 填写', 'Fill with AI', 'AI で入力', 'AI 填寫')}
      </Button>
    </View>
  )
}

export function ButtonLoading() {
  const busy = signal(false)
  const save = () => {
    busy.set(true)
    setTimeout(() => busy.set(false), 1500)
  }
  return (
    <View class="flex-row items-center gap-2">
      <Button variant="primary" loading={busy()} onPress={save}>
        {tx('保存', 'Save', '保存', '儲存')}
      </Button>
      <Button variant="outline" loading>
        {tx('同步中', 'Syncing', '同期中', '同步中')}
      </Button>
    </View>
  )
}

export function ButtonDisabled() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="primary" disabled>
        {tx('主按钮', 'Primary', 'プライマリ', '主按鈕')}
      </Button>
      <Button disabled>{tx('次按钮', 'Secondary', 'セカンダリ', '次按鈕')}</Button>
      <Button variant="outline" disabled>
        {tx('描边', 'Outline', 'アウトライン', '描邊')}
      </Button>
    </View>
  )
}

export function ButtonCustomIcon() {
  return (
    <View class="w-70 max-w-full gap-2">
      <Button
        variant="primary"
        size="md"
        icon={(state) => (
          <View class="items-center justify-center">
            <Icon name="phone" size={state.size} color={state.color} />
            <View class="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-primary-foreground" />
          </View>
        )}
      >
        {tx('接听', 'Answer', '応答', '接聽')} <Text class={`${TEXT_SIZE.small} text-primary-foreground`}>00:12</Text>
      </Button>
      <Button tone="warning" align="start" testID="button-align-start" icon={(state) => <Icon name="pencil" size={state.size} color={state.color} />}>
        {tx('话后处理 01:29', 'After-call work 01:29', '後処理 01:29', '話後處理 01:29')}
      </Button>
      <Button tone="warning" align="start" class="min-w-0" icon={(state) => <Icon name="pencil" size={state.size} color={state.color} />}>
        {tx('话后处理 01:29 · 回到这通电话写服务小记', 'After-call work 01:29 · back to this call to write the note', '後処理 01:29 · この通話に戻ってメモを書く', '話後處理 01:29 · 回到這通電話寫服務小記')}
      </Button>
    </View>
  )
}
