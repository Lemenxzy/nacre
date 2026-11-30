import { Text, View, signal } from 'nsh'
import { Button, TEXT_SIZE, TOUCH } from 'nacre'
import { ComposerFrame } from 'nacre/chat'
import type { ComposerChip } from 'nacre/chat'
import { tx } from '../i18n'

export function ComposerUsage() {
  const text = signal('')
  const sent = signal<string[]>([])
  const chips = signal<ComposerChip[]>([
    { id: 'q1', text: tx('那中签率大概多少？', 'What’s the allotment rate, roughly?', '当選率はどのくらいですか？', '那中籤率大概多少？') },
  ])
  const canSend = () => text().trim() !== '' || chips().length > 0
  const send = () => {
    if (!canSend()) return
    sent.update((list) => [...list, text()])
    text.set('')
    chips.set([])
  }
  return (
    <View class="w-[420px] max-w-full gap-2">
      <ComposerFrame
        testID="demo-composer-frame"
        value={text()}
        onChange={(value) => text.set(value)}
        onSubmit={send}
        placeholder={tx('问点什么', 'Ask anything', '何でも質問', '問點甚麼')}
        chips={chips()}
        onRemoveChip={(id) => chips.update((list) => list.filter((chip) => chip.id !== id))}
        onSend={send}
        sendIcon="sparkles"
        canSend={canSend()}
      />
      <Text testID="demo-composer-frame-sent" class={`${TOUCH ? 'px-4' : ''} ${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('已发送', 'Sent', '送信済み', '已發送')} ${sent().length}`}</Text>
    </View>
  )
}

export function ComposerStreaming() {
  const text = signal('')
  const streaming = signal(true)
  return (
    <View class="w-[420px] max-w-full">
      <ComposerFrame
        testID="demo-composer-streaming"
        value={text()}
        onChange={(value) => text.set(value)}
        placeholder={tx('继续追问', 'Follow up', '続けて質問', '繼續追問')}
        streaming={streaming()}
        onStop={() => streaming.set(false)}
        onSend={() => streaming.set(true)}
        canSend={text().trim() !== ''}
      />
    </View>
  )
}

export function ComposerDisabled() {
  const started = signal(false)
  return (
    <View class="w-[420px] max-w-full h-[120px]">
      <ComposerFrame
        testID="demo-composer-disabled"
        class="flex-1"
        disabled={!started()}
        stacked
        placeholder={tx('会话已结束', 'This conversation has ended', 'この会話は終了しました', '會話已結束')}
        footer={
          <>
            <View class="flex-1" />
            <Button testID="demo-composer-start" variant="primary" size="sm" onPress={() => started.set(true)}>
              {tx('发起会话', 'Start conversation', '会話を開始', '發起會話')}
            </Button>
          </>
        }
      />
    </View>
  )
}
