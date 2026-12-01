import { Text, View, signal } from 'nsh'
import { Input } from 'nsh/base'
import { ChatComposerFrame, ChatReplyReference } from 'nacre/chat'
import { IconButton, TEXT_SIZE, TOUCH } from 'nacre'
import { tx } from '../i18n'

export function ChatComposerUsage() {
  const focused = signal(false)
  const text = signal('')
  const quoting = signal(true)
  return (
    <View class="w-130 max-w-full h-40">
      <ChatComposerFrame
        testID="demo-composer"
        class="flex-1"
        focused={focused()}
        header={
          <If when={quoting()}>
            <ChatReplyReference
              variant="composer"
              class="mx-3 mt-2"
              prefix={tx('回复', 'Reply to', '返信先', '回覆')}
              author={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')}
              preview={tx('那中签率大概多少？', 'What’s the allotment rate, roughly?', '当選率はどのくらいですか？', '那中籤率大概多少？')}
              onDismiss={() => quoting.set(false)}
              dismissLabel={tx('取消引用', 'Cancel quote', '引用を取り消す', '取消引用')}
            />
          </If>
        }
        footer={
          <>
            <IconButton icon="image" label={tx('图片', 'Image', '画像', '圖片')} />
            <IconButton icon="sparkles" label={tx('写作助手', 'Writing assistant', 'ライティング支援', '寫作助手')} />
            <View class="flex-1" />
            <If when={!TOUCH}><Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground mr-2`}>{tx('⏎ 发送', '⏎ to send', '⏎ で送信', '⏎ 發送')}</Text></If>
            <IconButton testID="demo-composer-send" icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round={TOUCH} label={tx('发送', 'Send', '送信', '發送')} disabled={!text().trim()} onPress={() => text.set('')} />
          </>
        }
      >
        <Input
          testID="demo-composer-input"
          accessibilityLabel={tx('消息内容', 'Message', 'メッセージ本文', '訊息內容')}
          value={text()}
          onChange={(e) => text.set(e.value)}
          onFocus={() => focused.set(true)}
          onBlur={() => focused.set(false)}
          placeholder={tx('输入消息…', 'Write a message…', 'メッセージを入力…', '輸入訊息…')}
          class={`flex-1 px-3 pt-2 ${TEXT_SIZE.body} text-foreground placeholder:text-muted-foreground`}
        />
      </ChatComposerFrame>
    </View>
  )
}

export function ChatComposerCollapsed() {
  return (
    <View class="w-130 max-w-full h-12">
      <ChatComposerFrame
        testID="demo-composer-collapsed"
        class="flex-1"
        focused={false}
        collapsed
        leading={<IconButton icon="plus" variant="secondary" round label={tx('图片', 'Image', '画像', '圖片')} />}
        trailing={
          <View class="flex-row items-center gap-2">
            <If when={!TOUCH}><Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('⌘/ 快捷语', '⌘/ Quick replies', '⌘/ 定型文', '⌘/ 快捷語')}</Text></If>
            <IconButton icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round={TOUCH} disabled label={tx('发送', 'Send', '送信', '發送')} />
          </View>
        }
      >
        <Text class={`flex-1 min-w-0 truncate px-2 ${TEXT_SIZE.body} text-muted-foreground`}>{tx('回复 陈智源…', 'Reply to Chen Zhiyuan…', 'チェン・ジーユエンに返信…', '回覆 陳智源…')}</Text>
      </ChatComposerFrame>
    </View>
  )
}
