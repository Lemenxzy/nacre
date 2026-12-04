# 回复引用

> ChatReplyReference 在气泡中展示已发送回复的原文摘要，也可在输入区显示当前引用。应用通过 onPress 决定查看上下文还是定位原消息，通过 onDismiss 取消待发送的引用。

状态：experimental · 组件：ChatReplyReference

## 引入

```tsx
import { ChatReplyReference } from 'nacre/chat'
```

## 气泡内的引用

把引用放在回复正文之后，显示原作者和最多两行摘要。桌面工作台点击它会打开右栏，同时展示原消息和这条回复，用户可以再从右栏定位其中任一条。示例在会话中展示原文和回复，点引用可查看这两条消息的上下文。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, Card, IconButton, TEXT_SIZE, TOUCH } from 'nacre'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, ChatTimeDivider, chatTextClass } from 'nacre/chat'

export function ChatReplyUsage() {
  const context = signal(false)
  const original = () => '结算币种在「资产 › 现金 › 结算币种」里改'
  const reply = () => '改完之后新成交按港币结算'
  const customer = () => '陈智源'
  const agent = () => '林嘉怡'
  const read = () => <ChatDeliveryIndicator status="read" label="已读" />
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
      <If when={TOUCH} else={<ChatDatePill label="今天" />}>
        <ChatTimeDivider testID="demo-reply-time" label="09:45" />
      </If>
      {row('incoming', '09:45', '我想把结算币种换成港币，请问在哪里设置？', true)}
      {row('outgoing', '09:46', original())}
      <If when={TOUCH}><ChatTimeDivider label="09:56" /></If>
      {row('incoming', '09:56', '找到了，已经改好了。今天新下的单用哪种币结算？', TOUCH)}
      <ChatMessage testID="demo-reply-outgoing" side="outgoing" first inset={21} author={agent()} meta="09:57" leading={read()}>
        <ChatBubble side="outgoing" first>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{reply()}</Text>
          <ChatReplyReference testID="demo-reply" author={agent()} preview={original()}
            accessibilityLabel="查看回复上下文"
            onPress={() => context.set(true)} />
        </ChatBubble>
      </ChatMessage>
      <If when={context()}>
        <Card testID="demo-reply-context" size="sm" class="mx-3 mt-3">
          <View class="flex-row items-center justify-between gap-2">
            <Text class={`${TEXT_SIZE.small} font-medium text-foreground`}>回复上下文</Text>
            <IconButton testID="demo-reply-context-close" icon="close" label="关闭" onPress={() => context.set(false)} />
          </View>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{original()}</Text>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>回复</Text>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{reply()}</Text>
        </Card>
      </If>
    </View>
  )
}
```

## 示例

### 媒体、文件与已撤回引用

图片和视频用 leading 放缩略图或类型图标，音频用音量图标，文件显示图标与文件名。不提供 onPress 可作只读预览。原消息撤回时传 disabled，桌面可用 disabledHint 解释原因。

```tsx
import { Text, View } from 'nsh'
import { Icon, TEXT_SIZE } from 'nacre'
import { ChatBubble, ChatReplyReference, chatTextClass } from 'nacre/chat'

export function ChatReplyKinds() {
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <ChatBubble side="incoming" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>就是这张</Text>
        <ChatReplyReference
          author="陈智源"
          leading={
            <View class="w-10 h-10 rounded bg-muted items-center justify-center">
              <Icon name="image" size={16} color="text-tertiary" />
            </View>
          }
        />
      </ChatBubble>
      <ChatBubble side="incoming" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>文件收到了吗？</Text>
        <ChatReplyReference leading={<Icon name="file" size={16} color="muted-foreground" />} preview="statement.pdf" />
      </ChatBubble>
      <ChatBubble side="incoming" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>语音收到了</Text>
        <ChatReplyReference testID="demo-reply-audio" author="陈智源"
          leading={<Icon name="volume" size={16} color="muted-foreground" />} />
      </ChatBubble>
      <ChatBubble side="outgoing" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>原消息已撤回</Text>
        <ChatReplyReference
          testID="demo-reply-disabled"
          author="陈智源"
          preview="加我微信私聊"
          disabled
          disabledHint="原消息已撤回"
        />
      </ChatBubble>
    </View>
  )
}
```

### 输入区的引用条

variant="composer" 展示作者和单行摘要。点击摘要会定位并短暂高亮原消息，同时保留引用。只有取消按钮才清除引用。

手机：手机引用条分行显示作者与摘要，可点区域至少 44pt。点摘要定位原消息，点取消清除引用。

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre'
import { ChatBubble, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre/chat'

export function ChatReplyComposer() {
  const quoting = signal(true)
  const highlighted = signal(false)
  const original = () => '那中签率大概多少？'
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
      <If when={quoting()} else={<Button testID="demo-reply-again" size="xs" onPress={() => quoting.set(true)}>再引用一次</Button>}>
        <ChatReplyReference
          variant="composer"
          testID="demo-reply-bar"
          prefix="回复"
          author="陈智源"
          preview={original()}
          onPress={locate}
          onDismiss={() => quoting.set(false)}
          dismissLabel="取消引用"
        />
      </If>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 移到可交互的引用、输入区摘要或取消按钮 |
| Space / Return | 查看引用，或执行当前聚焦的取消操作 |

## 无障碍

- 有 onPress 的引用才报告为按钮，可用 accessibilityLabel 说明动作。
- 输入区摘要默认朗读 prefix 和 author。取消按钮使用 dismissLabel。

## 该用 / 不该用

**该用**

- 文本引用提供可读的纯文本摘要
- 保留引用直到发送或明确取消
- 在原消息不可查看时禁用引用

**不该用**

- 在引用块里嵌套可点控件
- 只读内容传空的 onPress

## API

### ChatReplyReference

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `'message' \| 'composer'` | — | message：气泡里的原消息摘要，激活时调用 onPress； composer：输入区上方「回复 某人：…」条，带取消 |
| `author` | `string` | — | 原消息作者 |
| `preview` | `string` | — | 原消息摘要（文字、文件名）；图片等用 leading 放缩略图，可不给 |
| `leading` | `JSX.Element` | — | 摘要前的缩略图或类型图标（message 变体） |
| `prefix` | `string` | — | composer 变体作者前的动词，如「回复」 |
| `disabled` | `boolean` | — | message 变体的原消息不可查看时禁用点击，桌面用 disabledHint 提示原因 |
| `disabledHint` | `string` | — |  |
| `onPress` | `() => void` | — |  |
| `onDismiss` | `() => void` | — | composer 变体的取消 |
| `dismissLabel` | `string` | — |  |
| `accessibilityLabel` | `string` | — |  |
| `testID` | `string` | — | 根节点；可点区 `${testID}-open`、取消钮 `${testID}-dismiss`、摘要 `${testID}-text` |
| `class` | `string` | — |  |

\* 必填

## 相关

- 聊天消息（chat-message）
- 消息输入区（composer）
- 消息时间线（chat-timeline）
