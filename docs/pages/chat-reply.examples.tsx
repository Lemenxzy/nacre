import { Text, View, cleanup, signal } from 'nsh'
import { Avatar, Button, Card, Icon, IconButton, TEXT_SIZE, TOUCH } from 'nacre'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, ChatTimeDivider, chatTextClass } from 'nacre/chat'
import { tx } from '../i18n'

export function ChatReplyUsage() {
  const context = signal(false)
  const original = () => tx('结算币种在「资产 › 现金 › 结算币种」里改', 'Change the settlement currency in “Assets › Cash › Settlement currency”', '決済通貨は「資産 › 現金 › 決済通貨」で変更できます', '結算幣種在「資產 › 現金 › 結算幣種」裡改')
  const reply = () => tx('改完之后新成交按港币结算', 'After the change, new trades settle in HKD', '変更後の新規約定は香港ドルで決済されます', '改完之後新成交按港幣結算')
  const customer = () => tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')
  const agent = () => tx('林嘉怡', 'Lin Jiayi', 'リン・ジアイー', '林嘉怡')
  const read = () => <ChatDeliveryIndicator status="read" label={tx('已读', 'Read', '既読', '已讀')} />
  const row = (side: 'incoming' | 'outgoing', meta: string, body: string, afterSeparator = false) => (
    <ChatMessage side={side} first afterSeparator={afterSeparator} inset={21} meta={meta} author={side === 'incoming' ? customer() : agent()}
      avatar={side === 'incoming' ? <Avatar person size={32} name={customer()} /> : undefined}
      leading={side === 'outgoing' ? read() : undefined}>
      <ChatBubble side={side} first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{body}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  return (
    <View testID="demo-reply-thread" class="w-full pb-4">
      <If when={TOUCH} else={<ChatDatePill label={tx('今天', 'Today', '今日', '今天')} />}>
        <ChatTimeDivider testID="demo-reply-time" label="09:45" />
      </If>
      {row('incoming', '09:45', tx('我想把结算币种换成港币，请问在哪里设置？', 'Where do I change my settlement currency to HKD?', '決済通貨を香港ドルに変更する設定はどこですか？', '我想把結算幣種換成港幣，請問在哪裡設置？'), true)}
      {row('outgoing', '09:46', original())}
      <If when={TOUCH}><ChatTimeDivider label="09:56" /></If>
      {row('incoming', '09:56', tx('找到了，已经改好了。今天新下的单用哪种币结算？', 'Found it and made the change. What currency will my new orders settle in?', '設定を変更できました。今日の新しい注文はどの通貨で決済されますか？', '找到了，已經改好了。今天新下的單用哪種幣結算？'), TOUCH)}
      <ChatMessage testID="demo-reply-outgoing" side="outgoing" first inset={21} author={agent()} meta="09:57" leading={read()}>
        <ChatBubble side="outgoing" first>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{reply()}</Text>
          <ChatReplyReference testID="demo-reply" author={agent()} preview={original()}
            accessibilityLabel={tx('查看回复上下文', 'View reply context', '返信の前後を表示', '查看回覆上下文')}
            onPress={() => context.set(true)} />
        </ChatBubble>
      </ChatMessage>
      <If when={context()}>
        <Card testID="demo-reply-context" size="sm" class="mx-3 mt-3">
          <View class="flex-row items-center justify-between gap-2">
            <Text class={`${TEXT_SIZE.small} font-medium text-foreground`}>{tx('回复上下文', 'Reply context', '返信の前後', '回覆上下文')}</Text>
            <IconButton testID="demo-reply-context-close" icon="close" label={tx('关闭', 'Close', '閉じる', '關閉')} onPress={() => context.set(false)} />
          </View>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{original()}</Text>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('回复', 'Reply', '返信', '回覆')}</Text>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{reply()}</Text>
        </Card>
      </If>
    </View>
  )
}

export function ChatReplyKinds() {
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <ChatBubble side="incoming" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{tx('就是这张', 'This one', 'これです', '就是這張')}</Text>
        <ChatReplyReference
          author={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')}
          leading={
            <View class="w-10 h-10 rounded bg-muted items-center justify-center">
              <Icon name="image" size={16} color="text-tertiary" />
            </View>
          }
        />
      </ChatBubble>
      <ChatBubble side="incoming" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{tx('文件收到了吗？', 'Did you get the file?', 'ファイルは届きましたか？', '文件收到了嗎？')}</Text>
        <ChatReplyReference leading={<Icon name="file" size={16} color="muted-foreground" />} preview="statement.pdf" />
      </ChatBubble>
      <ChatBubble side="incoming" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{tx('语音收到了', 'I got your voice message', '音声が届きました', '語音收到了')}</Text>
        <ChatReplyReference testID="demo-reply-audio" author={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')}
          leading={<Icon name="volume" size={16} color="muted-foreground" />} />
      </ChatBubble>
      <ChatBubble side="outgoing" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{tx('原消息已撤回', 'The original was recalled', '元のメッセージは取り消されました', '原訊息已撤回')}</Text>
        <ChatReplyReference
          testID="demo-reply-disabled"
          author={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')}
          preview={tx('加我微信私聊', 'Add me on WeChat', 'WeChat で個別に話しましょう', '加我微信私聊')}
          disabled
          disabledHint={tx('原消息已撤回', 'The original was recalled', '元のメッセージは取り消されました', '原訊息已撤回')}
        />
      </ChatBubble>
    </View>
  )
}

export function ChatReplyComposer() {
  const quoting = signal(true)
  const highlighted = signal(false)
  const original = () => tx('那中签率大概多少？', 'What’s the allotment rate, roughly?', '当選率はどのくらいですか？', '那中籤率大概多少？')
  let timer: ReturnType<typeof setTimeout> | undefined
  const locate = () => {
    if (timer !== undefined) clearTimeout(timer)
    highlighted.set(true)
    timer = setTimeout(() => highlighted.set(false), 1500)
  }
  cleanup(() => { if (timer !== undefined) clearTimeout(timer) })
  return (
    <View class="w-105 max-w-full gap-2">
      <ChatMessage testID="demo-reply-original" side="incoming" first highlighted={highlighted() ? 'flash' : null}>
        <ChatBubble side="incoming" first>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{original()}</Text>
        </ChatBubble>
      </ChatMessage>
      <If when={quoting()} else={<Button testID="demo-reply-again" size="xs" onPress={() => quoting.set(true)}>{tx('再引用一次', 'Quote again', 'もう一度引用', '再引用一次')}</Button>}>
        <ChatReplyReference
          variant="composer"
          testID="demo-reply-bar"
          prefix={tx('回复', 'Reply to', '返信先', '回覆')}
          author={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')}
          preview={original()}
          onPress={locate}
          onDismiss={() => quoting.set(false)}
          dismissLabel={tx('取消引用', 'Cancel quote', '引用を取り消す', '取消引用')}
        />
      </If>
    </View>
  )
}
