# Chat messages

> Lay out incoming and outgoing rows with ChatMessage and wrap their contents in ChatBubble. ChatDeliveryIndicator shows delivery and retry states. ChatCollapsibleMessage folds long text based on its rendered height.

Status: experimental · Components: ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage

## Import

```tsx
import { ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage } from 'nacre/chat'
```

## Grouped messages and actions

The first desktop row puts the author and time above the bubble. Incoming messages reserve an avatar column. Hover or focus the second question to reveal its time and reply button beside the bubble. The app controls actionsVisible. Put delivery in leading and set pending while sending to announce the row as busy.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, IconButton, LongPressMenu, TEXT_SIZE, TOUCH } from 'nacre'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, ChatTimeDivider, chatTextClass } from 'nacre/chat'

export function ChatMessageUsage() {
  const customer = () => 'Chen Zhiyuan'
  const agent = () => 'Lin Jiayi'
  const question = () => 'When are the results out?'
  const reply = () => 'Reply'
  const hovered = signal(false)
  const focused = signal(false)
  const quoting = signal(false)
  const earlier = (side: 'incoming' | 'outgoing', time: string, body: string, afterSeparator = false) => (
    <ChatMessage side={side} first afterSeparator={afterSeparator} inset={21} meta={time} author={side === 'incoming' ? customer() : agent()}
      avatar={side === 'incoming' ? <Avatar person size={32} name={customer()} /> : undefined}
      leading={side === 'outgoing' ? <ChatDeliveryIndicator status="read" label="Read" /> : undefined}>
      <ChatBubble side={side} first>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{body}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  const questionRow = (openMenu?: () => void) => (
    <View onFocusIn={() => focused.set(true)} onFocusOut={() => focused.set(false)}>
      <ChatMessage testID="demo-chat-in-2" side="incoming" inset={21} meta="10:42" metaTestID="demo-chat-group-time"
        onLongPress={openMenu} focusable={!TOUCH} accessibilityLabel={question()} onHoverChange={(next) => hovered.set(next)}
        actionsVisible={hovered() || focused()} actionsTestID="demo-chat-actions"
        actions={<IconButton size="xs" icon="reply" testID="demo-chat-reply" label={reply()} onPress={() => quoting.set(true)} />}>
        <ChatBubble side="incoming">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{question()}</Text>
        </ChatBubble>
      </ChatMessage>
    </View>
  )
  return (
    <View testID="demo-chat" class="w-full pb-4">
      <If when={TOUCH} else={<ChatDatePill label="Today" />}>
        <ChatTimeDivider testID="demo-chat-time" label="10:32" />
      </If>
      {earlier('incoming', '10:32', 'Hi, I applied for an IPO yesterday. Where can I check its status?', true)}
      {earlier('outgoing', '10:33', 'Open your subscription history and select the application to see its status.')}
      <If when={TOUCH}><ChatTimeDivider label="10:42" /></If>
      <ChatMessage testID="demo-chat-in-1" side="incoming" first afterSeparator={TOUCH} inset={21} avatar={<Avatar name={customer()} person size={32} />} author={customer()} meta="10:42" metaTestID="demo-chat-header-time">
        <ChatBubble side="incoming" first>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>What’s the allotment rate, roughly?</Text>
        </ChatBubble>
      </ChatMessage>
      {TOUCH
        ? <LongPressMenu scrim={false} inverse items={() => [{ label: reply(), icon: 'reply', onSelect: () => quoting.set(true) }]}>{questionRow}</LongPressMenu>
        : questionRow()}
      <ChatMessage testID="demo-chat-out-1" side="outgoing" first inset={21} author={agent()} meta="10:43" leading={<ChatDeliveryIndicator status="read" label="Read" />}>
        <ChatBubble side="outgoing" first>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>Results usually come out the evening before listing</Text>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-chat-out-2" side="outgoing" inset={21} pending leading={<ChatDeliveryIndicator status="sending" label="Sending" />}>
        <ChatBubble side="outgoing">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>I’ll send you the link shortly</Text>
        </ChatBubble>
      </ChatMessage>
      <If when={quoting()}>
        <ChatReplyReference testID="demo-chat-quoting" variant="composer" class="mx-3 mt-2" prefix={reply()}
          author={customer()} preview={question()} onDismiss={() => quoting.set(false)} />
      </If>
    </View>
  )
}
```

## Examples

### Seekable current line

In a call transcript, use compact and current to identify the playing line. Activate a bubble with a pointer, Return or Space. Switching lines preserves the border width.

Phone: Tap to select the current line. The compact bubble keeps a 1pt border.

```tsx
import { Text, signal } from 'nsh'
import { TEXT_SIZE } from 'nacre'
import { ChatBubble, chatTextClass } from 'nacre/chat'

export function ChatCurrentBubble() {
  const current = signal(false)
  const label = () => 'I will check the record'
  return (
    <ChatBubble testID="demo-current-bubble" side="outgoing" variant="compact" current={current()}
      accessibilityLabel={label()} onPress={() => current.update((value) => !value)}>
      <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing', current())}`}>{label()}</Text>
    </ChatBubble>
  )
}
```

### Bubble surfaces

The first bubble tightens the top corner on the sender’s side. Desktop outgoing bubbles use a distinct fill and a subtle brand border. Override borderClass for cases such as a quality review flag. Use media for a single image that fills the bubble.

Phone: Filled outgoing bubbles use the solid brand color by default. Apply chatTextClass(side) to the text.

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE } from 'nacre'
import { ChatBubble, chatTextClass } from 'nacre/chat'

export function ChatMessageBubbles() {
  const text = (side: 'incoming' | 'outgoing', s: string) => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{s}</Text>
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ChatBubble side="incoming" first>{text('incoming', 'Incoming · first')}</ChatBubble>
      <ChatBubble side="incoming">{text('incoming', 'Incoming · grouped')}</ChatBubble>
      <ChatBubble side="outgoing" first>{text('outgoing', 'Outgoing · first')}</ChatBubble>
      <ChatBubble side="outgoing">{text('outgoing', 'Outgoing · grouped')}</ChatBubble>
      <ChatBubble testID="demo-bubble-border" side="outgoing" borderClass="border-destructive">{text('outgoing', 'Custom border (QC hit)')}</ChatBubble>
    </View>
  )
}
```

### Folding long text

The expand button appears when the laid-out content exceeds maxHeight. The default is 240pt. This example uses 60pt on desktop and 72pt on touch devices. Store open by message ID so recycled list rows can restore their state.

```tsx
import { Text, View, signal } from 'nsh'
import { TEXT_SIZE, TOUCH } from 'nacre'
import { ChatBubble, ChatCollapsibleMessage, chatTextClass } from 'nacre/chat'

export function ChatMessageCollapsible() {
  const open = signal(false)
  return (
    <View class="w-full max-w-105">
      <ChatBubble side="incoming" first>
        <ChatCollapsibleMessage
          testID="demo-collapsible"
          open={open()}
          onOpenChange={(next) => open.set(next)}
          maxHeight={TOUCH ? 72 : 60}
          showMoreLabel="Show more"
          showLessLabel="Show less"
        >
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>
            Last Wednesday I deposited HKD 50,000 by FPS. My bank shows it was debited, but it has not arrived in the app. Support said it usually takes 1–3 business days, and this is day 5. I also filed ticket T0123 in the meantime, and the reply said it was being checked. I’d like to confirm three things: first, which step the funds are at; second, if the deposit fails, whether it is refunded the same way or I need to do something; third, whether my HK margin orders placed these days will be cancelled because the funds have not arrived. I’m also traveling next week, so could you email me the progress first.
          </Text>
        </ChatCollapsibleMessage>
      </ChatBubble>
    </View>
  )
}
```

### Delivery and retry

Sending shows a loader, sent a single check, delivered two gray checks and read two success-colored checks. A red warning marks a failed send. It can be activated when onRetry is provided and retry is enabled.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre'
import { ChatDeliveryIndicator } from 'nacre/chat'
import type { ChatDeliveryStatus } from 'nacre/chat'

export function ChatMessageDelivery() {
  const retried = signal(0)
  const label = (status: ChatDeliveryStatus) =>
    status === 'sending' ? 'Sending' : status === 'sent' ? 'Sent' : status === 'delivered' ? 'Delivered' : 'Read'
  const states: ChatDeliveryStatus[] = ['sending', 'sent', 'delivered', 'read']
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      {states.map((status) => (
        <View class="flex-row items-center gap-1.5">
          <ChatDeliveryIndicator testID={`demo-delivery-${status}`} status={status} label={label(status)} />
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{label(status)}</Text>
        </View>
      ))}
      <View class="flex-row items-center gap-1.5">
        <ChatDeliveryIndicator
          testID="demo-delivery-failed"
          status="failed"
          label="Not sent"
          retryLabel="Retry"
          onRetry={() => retried.update((n) => n + 1)}
        />
        <Text testID="demo-delivery-retried" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$Retry ${retried()}`}</Text>
      </View>
      <Button size="xs" variant="ghost" onPress={() => retried.set(0)}>
        Reset
      </Button>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus a message row, then move to its actions. Keep the toolbar visible while focus is inside the row |
| Return / Shift+F10 | The desktop workbench binds these keys on a focused row to open its message menu |
| Space / Return | Activate the focused expand, retry or selectable bubble control |

## Accessibility

- Give a focusable row an accessibilityLabel that identifies the message.
- Delivery states announce label. A failed send uses retryLabel when provided.
- Pass animate only when mounting newly arrived messages. Reduce Motion suppresses their entrance.

## Do / Don’t

**Do**

- Let the app determine the sender, grouping and delivery state
- Pass first and afterSeparator immediately after a divider
- Use below for translations or failure details and footer for quality review labels

**Don’t**

- Repeat the timestamp in every footer
- Animate paged-in history as new messages
- Make message actions reachable only on hover

## API

### ChatMessage

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` * | `ChatSide` | — |  |
| `first` | `boolean` | — | 一组的第一条：显示头像与作者，上方留组间距；组内后续消息只留小间距 |
| `afterSeparator` | `boolean` | — | 紧跟在日期胶囊、未读线这类分隔之后：不再叠组间距 |
| `avatar` | `JSX.Element` | — | 对方的头像（只在 first 时给）；对方消息总留一列头像宽，组内消息左缘对齐 |
| `avatarSize` | `number` | `32` | 头像列宽，默认 32 |
| `author` | `string` | — | 气泡上方的作者名（只在 first 时给）；手机只显示我方的 |
| `authorTestID` | `string` | — |  |
| `meta` | `string` | — | 发送时间（应用格式化，桌面给「18:06」）。一组的第一条写在头部「名字 · 时间」；组内其余消息不重复， 悬停（或键盘聚焦）时写在工具条开头。手机不显示：时间由消息流的时间分隔承担 |
| `metaTooltip` | `string` | — | 时间的悬停提示（完整时间，含秒） |
| `metaTestID` | `string` | — |  |
| `actions` | `JSX.Element` | — | 悬停工具条里的操作（xs IconButton）：浮在气泡外侧（对方在右、我方在左），对着气泡第一行，不压住任何消息； 气泡的最大宽度让出工具条的位置，工具条出现时不挪动任何东西 |
| `actionsVisible` | `boolean` | — | 工具条是否显示（悬停、键盘聚焦、翻译进行中），由应用决定 |
| `actionsTestID` | `string` | — |  |
| `leading` | `JSX.Element` | — | 气泡旁的小件（送达状态 ChatDeliveryIndicator）：我方在气泡左侧 |
| `children` * | `JSX.Element` | — | 气泡（ChatBubble）或撤回占位这类替代内容 |
| `below` | `JSX.Element` | — | 气泡下方、页脚上方（译文、发送失败说明） |
| `footer` | `JSX.Element` | — | 最下一行（质检标签这类挂在消息上的标记） |
| `pending` | `boolean` | — | 发送中，在辅助功能树标为忙碌，送达状态由 leading 呈现 |
| `highlighted` | `'flash' \| 'hit' \| null` | — | 定位闪烁（flash）或搜索命中（hit）的整行底色 |
| `animate` | `boolean` | — | 新到的消息播一次入场（MOTION.rise）；历史、补页、格子复用都传 false。只在挂载时读一次 |
| `inset` | `number` | `16` | 左右内边距，默认 16（与输入区对齐时由应用给） |
| `testID` | `string` | — |  |
| `accessibilityLabel` | `string` | — | 整行可聚焦时的读屏名（如「林嘉怡 的消息」） |
| `focusable` | `boolean` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `onHoverChange` | `(hovered: boolean) => void` | — |  |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — |  |
| `onLongPress` | `() => void` | — | 触控端长按（消息菜单的操作表）；桌面不给 |
| `onFocus` | `() => void` | — |  |
| `onBlur` | `() => void` | — |  |

\* required

### ChatBubble

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` * | `ChatSide` | — |  |
| `first` | `boolean` | — | 一组的第一条：发送方那一侧的上角收小（气泡尖角） |
| `variant` | `'filled' \| 'compact' \| 'media'` | — | filled 用在消息流；compact 缩小纵向内边距并保留 1pt 描边；media 用在单张图片 |
| `current` | `boolean` | — | 当前句。传入后切换时保留相同的描边宽度 |
| `onPress` | `() => void` | — | 提供时可用鼠标、Return 或 Space 激活 |
| `accessibilityLabel` | `string` | — |  |
| `tooltip` | `string` | — |  |
| `borderClass` | `string` | — | 描边颜色类（如质检命中 `border-destructive`）：给了就替换默认描边； 桌面我方 filled 默认浅品牌描边，手机我方 filled 默认用品牌实底 |
| `testID` | `string` | — |  |
| `children` * | `JSX.Element` | — |  |

\* required

### ChatDeliveryIndicator

| Prop | Type | Default | Description |
|---|---|---|---|
| `status` * | `ChatDeliveryStatus` | — |  |
| `label` * | `string` | — | 状态说明（读屏名与悬停提示）：「发送中」「已发送」「已读」；失败时是失败原因 |
| `onRetry` | `() => void` | — | 失败时点了重发；不给或 retryDisabled 时不可点，但红色标识仍是实色（不跟着淡到 40%） |
| `retryDisabled` | `boolean` | — |  |
| `retryLabel` | `string` | — | 失败钮的读屏名，如「重试」 |
| `testID` | `string` | — |  |

\* required

### ChatCollapsibleMessage

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | 是否展开（受控：应用按消息 key 记住，列表复用格子时不丢） |
| `onOpenChange` * | `(open: boolean) => void` | — |  |
| `maxHeight` | `number` | `240` | 收起时最多露出的高度（pt），默认 240（约 12 行正文）；内容不超过它就不出「展开」 |
| `showMoreLabel` * | `string` | — | 「展开全文」 |
| `showLessLabel` * | `string` | — | 「收起」 |
| `testID` | `string` | — | 根节点；切换钮是 `${testID}-toggle` |
| `children` * | `JSX.Element` | — | 正文（纯文本或 Markdown 视图）；不放图片与附件 |

\* required

## Related

- Reply references (chat-reply)
- Message timeline (chat-timeline)
- Avatar (avatar)
