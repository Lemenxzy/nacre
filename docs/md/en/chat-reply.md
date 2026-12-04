# Reply references

> ChatReplyReference shows the quoted excerpt inside a sent reply or the active quote above the composer. The app handles viewing context or locating the original through onPress and clears the pending quote through onDismiss.

Status: experimental · Components: ChatReplyReference

## Import

```tsx
import { ChatReplyReference } from 'nacre/chat'
```

## A reference inside a bubble

Place the original author and up to two lines of preview after the reply text. In the desktop workbench, pressing the reference opens a side panel with both the original and the reply. Either message can then be located from the panel. The example shows the original and reply in the conversation. Press the reference to read their context.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, Card, IconButton, TEXT_SIZE, TOUCH } from 'nacre'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, ChatTimeDivider, chatTextClass } from 'nacre/chat'

export function ChatReplyUsage() {
  const context = signal(false)
  const original = () => 'Change the settlement currency in “Assets › Cash › Settlement currency”'
  const reply = () => 'After the change, new trades settle in HKD'
  const customer = () => 'Chen Zhiyuan'
  const agent = () => 'Lin Jiayi'
  const read = () => <ChatDeliveryIndicator status="read" label="Read" />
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
      <If when={TOUCH} else={<ChatDatePill label="Today" />}>
        <ChatTimeDivider testID="demo-reply-time" label="09:45" />
      </If>
      {row('incoming', '09:45', 'Where do I change my settlement currency to HKD?', true)}
      {row('outgoing', '09:46', original())}
      <If when={TOUCH}><ChatTimeDivider label="09:56" /></If>
      {row('incoming', '09:56', 'Found it and made the change. What currency will my new orders settle in?', TOUCH)}
      <ChatMessage testID="demo-reply-outgoing" side="outgoing" first inset={21} author={agent()} meta="09:57" leading={read()}>
        <ChatBubble side="outgoing" first>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{reply()}</Text>
          <ChatReplyReference testID="demo-reply" author={agent()} preview={original()}
            accessibilityLabel="View reply context"
            onPress={() => context.set(true)} />
        </ChatBubble>
      </ChatMessage>
      <If when={context()}>
        <Card testID="demo-reply-context" size="sm" class="mx-3 mt-3">
          <View class="flex-row items-center justify-between gap-2">
            <Text class={`${TEXT_SIZE.small} font-medium text-foreground`}>Reply context</Text>
            <IconButton testID="demo-reply-context-close" icon="close" label="Close" onPress={() => context.set(false)} />
          </View>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{original()}</Text>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Reply</Text>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{reply()}</Text>
        </Card>
      </If>
    </View>
  )
}
```

## Examples

### Media, files and recalled messages

Use leading for an image or video thumbnail or type icon, a speaker icon for audio, and an icon with the filename for a file. Omit onPress for a read-only preview. Pass disabled when the original has been recalled and use disabledHint to explain the reason on desktop.

```tsx
import { Text, View } from 'nsh'
import { Icon, TEXT_SIZE } from 'nacre'
import { ChatBubble, ChatReplyReference, chatTextClass } from 'nacre/chat'

export function ChatReplyKinds() {
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <ChatBubble side="incoming" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>This one</Text>
        <ChatReplyReference
          author="Chen Zhiyuan"
          leading={
            <View class="w-10 h-10 rounded bg-muted items-center justify-center">
              <Icon name="image" size={16} color="text-tertiary" />
            </View>
          }
        />
      </ChatBubble>
      <ChatBubble side="incoming" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>Did you get the file?</Text>
        <ChatReplyReference leading={<Icon name="file" size={16} color="muted-foreground" />} preview="statement.pdf" />
      </ChatBubble>
      <ChatBubble side="incoming" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>I got your voice message</Text>
        <ChatReplyReference testID="demo-reply-audio" author="Chen Zhiyuan"
          leading={<Icon name="volume" size={16} color="muted-foreground" />} />
      </ChatBubble>
      <ChatBubble side="outgoing" first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>The original was recalled</Text>
        <ChatReplyReference
          testID="demo-reply-disabled"
          author="Chen Zhiyuan"
          preview="Add me on WeChat"
          disabled
          disabledHint="The original was recalled"
        />
      </ChatBubble>
    </View>
  )
}
```

### The composer reference

variant="composer" shows the author and a single-line excerpt. Pressing the preview locates and briefly highlights the original while keeping the quote. The dismiss button clears it.

Phone: On touch devices the author and excerpt have their own lines and the press target is at least 44pt tall. Tap the preview to locate the original, or dismiss to clear the quote.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre'
import { ChatBubble, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre/chat'

export function ChatReplyComposer() {
  const quoting = signal(true)
  const highlighted = signal(false)
  const original = () => 'What’s the allotment rate, roughly?'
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
      <If when={quoting()} else={<Button testID="demo-reply-again" size="xs" onPress={() => quoting.set(true)}>Quote again</Button>}>
        <ChatReplyReference
          variant="composer"
          testID="demo-reply-bar"
          prefix="Reply to"
          author="Chen Zhiyuan"
          preview={original()}
          onPress={locate}
          onDismiss={() => quoting.set(false)}
          dismissLabel="Cancel quote"
        />
      </If>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Move to an interactive reference, composer preview or dismiss button |
| Space / Return | View the reference or activate the focused dismiss button |

## Accessibility

- A reference with onPress is announced as a button. Supply accessibilityLabel to describe its action.
- The composer preview defaults to prefix and author for its name. The dismiss button uses dismissLabel.

## Do / Don’t

**Do**

- Use a readable plain-text excerpt for a text quote
- Keep the pending quote until it is sent or dismissed
- Disable a reference when the original cannot be viewed

**Don’t**

- Nest interactive controls inside a reference
- Pass an empty onPress to read-only content

## API

### ChatReplyReference

| Prop | Type | Default | Description |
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

\* required

## Related

- Chat messages (chat-message)
- Message composer (composer)
- Message timeline (chat-timeline)
