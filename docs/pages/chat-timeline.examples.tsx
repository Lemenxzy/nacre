import { Text, View, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre'
import { ChatBubble, ChatDatePill, ChatJumpToLatestButton, ChatMessage, ChatSystemPill, ChatTimelineSkeleton, ChatUnreadDivider, chatTextClass } from 'nacre/chat'
import { tx } from '../i18n'

export function ChatTimelineUsage() {
  const line = (side: 'incoming' | 'outgoing', s: string, first = false, afterSeparator = false) => (
    <ChatMessage side={side} first={first} afterSeparator={afterSeparator}>
      <ChatBubble side={side} first={first}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{s}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  return (
    <View testID="demo-timeline" class="w-full max-w-120 pb-3 rounded-lg border border-border bg-background">
      <ChatDatePill testID="demo-date" label={tx('昨天', 'Yesterday', '昨日', '昨天')} />
      {line('incoming', tx('资金什么时候退回？', 'When will the funds come back?', '資金はいつ戻りますか？', '資金甚麼時候退回？'), true, true)}
      {line('outgoing', tx('一般 1–3 个工作日', 'Usually 1–3 business days', '通常 1〜3 営業日です', '一般 1–3 個工作日'), true)}
      <ChatDatePill label={tx('今天', 'Today', '今日', '今天')} />
      {line('incoming', tx('还没到账', 'It hasn’t arrived yet', 'まだ入金されていません', '還沒到賬'), true, true)}
      <ChatSystemPill testID="demo-system-pill" label={tx('已为客户创建工单', 'A ticket was created for the customer', 'お客様のチケットを作成しました', '已為客戶建立工單')} />
      <ChatUnreadDivider testID="demo-unread" label={tx('以下为新消息', 'New messages', 'ここから新着', '以下為新訊息')} />
      {line('incoming', tx('能帮我查一下吗？', 'Could you check for me?', '確認してもらえますか？', '能幫我查一下嗎？'), true, true)}
      {line('incoming', tx('流水号 T0123', 'Reference T0123', '取引番号 T0123', '流水號 T0123'))}
    </View>
  )
}

export function ChatTimelineJump() {
  const away = signal(true)
  const fresh = signal(3)
  return (
    <View class="gap-2">
      <View class="relative w-full max-w-120 h-30 rounded-lg border border-border bg-background items-center justify-center">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{away()
          ? tx('正在看历史消息', 'Reading history', '履歴を表示中', '正在看歷史訊息')
          : tx('已到最新消息', 'At the latest message', '最新のメッセージを表示中', '已到最新訊息')}</Text>
        <ChatJumpToLatestButton
          testID="demo-jump"
          labelTestID="demo-jump-label"
          visible={away()}
          label={tx('回到底部', 'Back to latest', '最新へ', '回到底部')}
          text={fresh() > 0 ? `${fresh()} ${tx('条新消息', 'new messages', '件の新着', '條新訊息')}` : undefined}
          onPress={() => {
            away.set(false)
            fresh.set(0)
          }}
        />
      </View>
      <View class="flex-row gap-2">
        <Button size="xs" testID="demo-jump-away" onPress={() => away.set(true)}>
          {tx('往上翻', 'Scroll up', '上へスクロール', '往上翻')}
        </Button>
        <Button size="xs" variant="ghost" testID="demo-jump-arrival" onPress={() => { if (away()) fresh.update((n) => n + 1) }}>
          {tx('来一条新消息', 'A new message', '新着を追加', '來一條新訊息')}
        </Button>
      </View>
    </View>
  )
}

export function ChatTimelineNotice() {
  return (
    <View class="w-45 gap-2">
      <ChatSystemPill testID="demo-notice-short" label={tx('已创建工单', 'Ticket created', 'チケット作成済み', '已建立工單')} />
      <ChatSystemPill testID="demo-notice-long" label={tx('客服已创建跟进工单，将在下一个工作日与客户联系。', 'A follow-up ticket was created. Support will contact the customer on the next business day.', 'フォローアップチケットを作成しました。翌営業日にお客様へご連絡します。', '客服已建立跟進工單，將在下一個工作日與客戶聯絡。')} />
    </View>
  )
}

export function ChatTimelineLoading() {
  return (
    <View class="w-full max-w-120 gap-3">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('初次加载', 'Initial load', '初回読み込み', '初次載入')}</Text>
      <View class="h-64 rounded-lg border border-border">
        <ChatTimelineSkeleton testID="demo-timeline-loading" />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('加载更早消息', 'Loading earlier messages', '過去のメッセージを読み込み中', '載入較早訊息')}</Text>
      <ChatTimelineSkeleton testID="demo-timeline-earlier" variant="earlier" />
    </View>
  )
}
