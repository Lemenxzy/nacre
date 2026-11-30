import { Text, View, signal } from 'nsh'
import { Button, Icon, TEXT_SIZE } from 'nacre'
import { ChatBubble, ChatReplyReference, chatTextClass } from 'nacre/chat'
import { tx } from '../i18n'

export function ChatReplyUsage() {
  const located = signal(0)
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <ChatBubble side="outgoing" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{tx('改完之后新成交按港币结算', 'After the change, new trades settle in HKD', '変更後の新規約定は香港ドルで決済されます', '改完之後新成交按港幣結算')}</Text>
        <ChatReplyReference
          testID="demo-reply"
          author={tx('林嘉怡', 'Lin Jiayi', 'リン・ジアイー', '林嘉怡')}
          preview={tx('结算币种在「资产 › 现金 › 结算币种」里改', 'Change the settlement currency in “Assets › Cash › Settlement currency”', '決済通貨は「資産 › 現金 › 決済通貨」で変更できます', '結算幣種在「資產 › 現金 › 結算幣種」裡改')}
          onPress={() => located.update((n) => n + 1)}
        />
      </ChatBubble>
      <Text testID="demo-reply-located" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('已定位 ', 'Located ', '移動 ', '已定位 ')}${located()}`}</Text>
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
      <ChatBubble side="outgoing" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{tx('原消息已撤回', 'The original was recalled', '元のメッセージは取り消されました', '原訊息已撤回')}</Text>
        <ChatReplyReference
          testID="demo-reply-disabled"
          author={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')}
          preview={tx('加我微信私聊', 'Add me on WeChat', 'WeChat で個別に話しましょう', '加我微信私聊')}
          disabled
          disabledHint={tx('原消息已撤回', 'The original was recalled', '元のメッセージは取り消されました', '原訊息已撤回')}
          onPress={() => {}}
        />
      </ChatBubble>
    </View>
  )
}

export function ChatReplyComposer() {
  const quoting = signal(true)
  return (
    <View class="w-[420px] max-w-full gap-2">
      <If when={quoting()} else={<Button testID="demo-reply-again" size="xs" onPress={() => quoting.set(true)}>{tx('再引用一次', 'Quote again', 'もう一度引用', '再引用一次')}</Button>}>
        <ChatReplyReference
          variant="composer"
          testID="demo-reply-bar"
          prefix={tx('回复', 'Reply to', '返信先', '回覆')}
          author={tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源')}
          preview={tx('那中签率大概多少？', 'What’s the allotment rate, roughly?', '当選率はどのくらいですか？', '那中籤率大概多少？')}
          onPress={() => {}}
          onDismiss={() => quoting.set(false)}
          dismissLabel={tx('取消引用', 'Cancel quote', '引用を取り消す', '取消引用')}
        />
      </If>
    </View>
  )
}
