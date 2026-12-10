import { View, signal } from 'nsh'
import { Segmented } from 'nacre'
import { tx } from '../i18n'

export function SegmentedUsage() {
  const range = signal<'today' | 'week' | 'month'>('today')
  return (
    <Segmented
      accessibilityLabel={tx('时间段', 'Time range', '期間', '時間段')}
      value={range()}
      onChange={(value) => range.set(value)}
      options={[
        { value: 'today', label: tx('今日', 'Today', '今日', '今日') },
        { value: 'week', label: tx('本周', 'This week', '今週', '本週') },
        { value: 'month', label: tx('本月', 'This month', '今月', '本月') },
      ]}
    />
  )
}

const sessionTabs = () => [
  { value: 'current' as const, label: tx('当前会话', 'Current chats', '対応中の会話', '當前會話') },
  { value: 'pending' as const, label: tx('待处理', 'Pending', '未処理', '待處理'), count: '3' },
  { value: 'closed' as const, label: tx('已关闭', 'Closed', '終了済み', '已關閉') },
]

export function SegmentedCounts() {
  const tab = signal<'current' | 'pending' | 'closed'>('current')
  return <Segmented accessibilityLabel={tx('会话', 'Chats', '会話', '會話')} value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
}

export function SegmentedSizes() {
  const tab = signal<'current' | 'pending' | 'closed'>('pending')
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md'] as const).map((size) => (
        <Segmented size={size} accessibilityLabel={`${tx('会话', 'Chats', '会話', '會話')} ${size}`} value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
      ))}
    </View>
  )
}

export function SegmentedDisabled() {
  return (
    <Segmented
      disabled
      accessibilityLabel={tx('时间段（无权限）', 'Time range (no permission)', '期間（権限なし）', '時間段（無權限）')}
      value="today"
      onChange={() => {}}
      options={[
        { value: 'today', label: tx('今日', 'Today', '今日', '今日') },
        { value: 'week', label: tx('本周', 'This week', '今週', '本週') },
      ]}
    />
  )
}

/** 铺满所在宽：列表栏顶的筛选，和上面的搜索框同宽；230 宽的栏里四段也不截断 */
export function SegmentedFill() {
  const filter = signal('all')
  return (
    <View class="w-57.5 max-w-full">
      <Segmented
        fill
        testID="seg-fill"
        accessibilityLabel={tx('会话筛选', 'Filter chats', '会話の絞り込み', '會話篩選')}
        value={filter()}
        onChange={(v) => filter.set(v)}
        options={[
          { value: 'all', label: tx('全部', 'All', 'すべて', '全部') },
          { value: 'on', label: tx('在线', 'Active', '対応中', '在線') },
          { value: 'todo', label: tx('待办', 'To-do', 'やること', '待辦') },
          { value: 'closed', label: tx('已关闭', 'Closed', '終了', '已關閉') },
        ]}
      />
    </View>
  )
}
