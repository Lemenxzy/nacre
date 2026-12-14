# Chat messages

> Lay out incoming and outgoing rows with ChatMessage (incoming bubbles on the left, outgoing on the right, on every platform) and wrap their contents in ChatBubble. ChatDeliveryIndicator shows delivery and retry states. ChatCollapsibleMessage folds long text based on its rendered height.

Status: experimental · Components: ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage

## Import

```tsx
import { ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage } from 'nacre/chat'
```

## Grouped messages and actions

Left and right bubbles, as in Telegram and WhatsApp: incoming on the left, outgoing on the right. Consecutive messages from one sender form a group. The name appears only on the first line of the group’s first bubble, as the name alone (ChatBubble author). Position and fill already tell clients from agents, so those get no role label; only senders that share the agent side but aren’t human agents, such as AI or the system, get one, as “name · AI” (authorTag; the app derives it from the sender type), colored per person (authorColor, the same palette as initials avatars). Avatars on both sides sit at the bottom of the group’s last bubble, which also carries the tail. Inside a group, corners on the sender’s side tighten so the bubbles read as one chain, 2pt apart. Images and files in a group are bubbles of that group and share its left edge. Bubbles take at most two thirds of the message area, capped at 520 and shrinking with narrow windows, and the avatar sits 12 away (6 from the tail tip). The app decides whether a group head shows the name (not when the same person continues on that side). A group head right after a date, unread line or system line passes afterSeparator so the group gap is not added twice. The hover toolbar sits just outside that bubble and stays hidden when it does not fit (the context menu still has every action). Each bubble shows its own time in the bottom-right corner (ChatBubble time), followed by delivery for outgoing messages (ChatDeliveryIndicator size="sm" in ChatBubble status): beside the text when it fits, otherwise on the next line, aligned right. Hover or focus the second question to reveal an icon-only toolbar beside the bubble; it never repeats the time or delivery. The app controls actionsVisible. Set pending while sending to announce the row as busy.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, IconButton, LongPressMenu, TEXT_SIZE, TOUCH } from 'nacre'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre/chat'

export function ChatMessageUsage() {
  const customer = () => 'Chen Zhiyuan'
  const agent = () => 'Lin Jiayi'
  const question = () => 'When are the results out?'
  const reply = () => 'Reply'
  const hovered = signal(false)
  const focused = signal(false)
  const quoting = signal(false)
  const read = () => <ChatDeliveryIndicator size="sm" status="read" label="Read" />
  const avatarOf = (side: 'incoming' | 'outgoing') => <Avatar size={32} name={side === 'incoming' ? customer() : agent()} self={side === 'outgoing'} />
  const earlier = (side: 'incoming' | 'outgoing', time: string, body: string, afterSeparator = false) => (
    <ChatMessage side={side} first last afterSeparator={afterSeparator} inset={21} avatar={avatarOf(side)}>
      <ChatBubble side={side} first last author={side === 'incoming' ? customer() : agent()} time={time} status={side === 'outgoing' ? read() : undefined}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{body}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  const questionRow = (openMenu?: () => void) => (
    <View onFocusIn={() => focused.set(true)} onFocusOut={() => focused.set(false)}>
      <ChatMessage testID="demo-chat-in-2" side="incoming" last inset={21} avatar={<Avatar testID="demo-chat-in-avatar" size={32} name={customer()} />}
        onLongPress={openMenu} focusable={!TOUCH} accessibilityLabel={question()} onHoverChange={(next) => hovered.set(next)}
        actionsVisible={hovered() || focused()} actionsTestID="demo-chat-actions"
        actions={<IconButton size="xs" icon="reply" testID="demo-chat-reply" label={reply()} onPress={() => quoting.set(true)} />}>
        <ChatBubble testID="demo-chat-in-2-bubble" side="incoming" last time="10:42" timeTestID="demo-chat-group-time">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{question()}</Text>
        </ChatBubble>
      </ChatMessage>
    </View>
  )
  return (
    <View testID="demo-chat" class="w-full pb-4">
      <ChatDatePill testID="demo-chat-date" label="Today" />
      {earlier('incoming', '10:32', 'Hi, I applied for an IPO yesterday. Where can I check its status?', true)}
      {earlier('outgoing', '10:33', 'Open your subscription history and select the application to see its status.')}
      {/* 一组两条：名字只在组首气泡里，头像与尾巴只在组尾 */}
      <ChatMessage testID="demo-chat-in-1" side="incoming" first inset={21}>
        <ChatBubble testID="demo-chat-in-1-bubble" side="incoming" first author={customer()} authorTestID="demo-chat-in-1-author" time="10:42">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>What’s the allotment rate, roughly?</Text>
        </ChatBubble>
      </ChatMessage>
      {TOUCH
        ? <LongPressMenu scrim={false} inverse items={() => [{ label: reply(), icon: 'reply', onSelect: () => quoting.set(true) }]}>{questionRow}</LongPressMenu>
        : questionRow()}
      <ChatMessage testID="demo-chat-out-1" side="outgoing" first inset={21}>
        <ChatBubble testID="demo-chat-out-1-bubble" side="outgoing" first author={agent()} time="10:43" timeTestID="demo-chat-out-1-time" status={<ChatDeliveryIndicator testID="demo-chat-out-1-status" size="sm" status="read" label="Read" />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>Results usually come out the evening before listing</Text>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-chat-out-2" side="outgoing" last inset={21} pending avatar={<Avatar testID="demo-chat-out-avatar" size={32} name={agent()} self />}>
        <ChatBubble testID="demo-chat-out-2-bubble" side="outgoing" last time="10:43" status={<ChatDeliveryIndicator size="sm" status="sending" label="Sending" />}>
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

filled (the default) draws left and right bubbles: bubble-other for incoming and bubble-self for outgoing. In a group, corners on the sender’s side tighten and the last bubble carries the tail. borderClass (such as a quality review flag) traces the bubble edge without taking space, so a late result does not rewrap the text. attachment holds file rows, audio, video and card messages directly on the bubble, with the time on its own line at the right. time and status sit in the bottom-right corner. Use media for a single image: the image sits inside a bubble of the same fill with a 4pt inset, clipped to concentric corners (the outer radius minus 4). The name and quote go above the image, and the tail of the last bubble grows from the outer bubble. plain is deprecated and draws as filled.

Phone: Touch devices use the same colors as desktop: a brand tint for outgoing bubbles, a dark brand color with light text in Dark Mode. Apply chatTextClass(side) to the text.

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE } from 'nacre'
import { ChatBubble, ChatDeliveryIndicator, chatTextClass } from 'nacre/chat'

export function ChatMessageBubbles() {
  const text = (side: 'incoming' | 'outgoing', s: string, variant?: 'attachment') => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side, false, variant)}`}>{s}</Text>
  return (
    <View class="flex-row flex-wrap items-start gap-4 p-3">
      <ChatBubble testID="demo-bubble-in" side="incoming" first last author="Chen Zhiyuan">{text('incoming', 'Incoming · with tail')}</ChatBubble>
      <ChatBubble testID="demo-bubble-out" side="outgoing" first last time="10:43" status={<ChatDeliveryIndicator size="sm" status="read" label="Read" />}>{text('outgoing', 'Outgoing · brand tint')}</ChatBubble>
      <ChatBubble testID="demo-bubble-border" side="outgoing" borderClass="border-destructive">{text('outgoing', 'Border (QC hit)')}</ChatBubble>
      <ChatBubble testID="demo-bubble-attachment" variant="attachment" side="incoming" time="10:44">{text('incoming', 'attachment · card inside the bubble', 'attachment')}</ChatBubble>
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
| `first` | `boolean` | — | 一组的第一条：上方留组间距 12（macOS「信息」的组间 8–12）；组内后续消息只隔 2，连成一串 |
| `last` | `boolean` | — | 一组的最后一条：头像贴在这条气泡的底边旁（气泡的尾巴由 ChatBubble last 画） |
| `afterSeparator` | `boolean` | — | 紧跟在分隔（日期、未读线、居中的系统行）之后：分隔自带上方留白，这里只补 6，不再叠组间距 12 |
| `avatar` | `JSX.Element` | — | 头像（只在 last 时画）：对方在气泡左侧、我方在右侧，底边贴组内最后一条气泡的底边（Telegram）。 组内每条都按头像列宽留出同样的边距，气泡外缘对齐；手机我方不画头像 |
| `avatarSize` | `number` | `32` | 头像列宽，默认 32；0 不留头像列（只读的窄消息流），气泡贴内边距 |
| `actions` | `JSX.Element` | — | 悬停工具条里的操作（xs IconButton，只放图标钮：时间与送达状态在气泡里，不进工具条）：贴在气泡外侧（对方在右、我方在左），没有底板、描边和投影，对着气泡第一行； 浮在气泡外侧的空白里，不占位、不挪动任何东西。只在 actionsVisible 时挂载，挂上后量一次：消息区太窄、外侧放不下就不出（操作走右键菜单） |
| `actionsVisible` | `boolean` | — | 工具条是否显示（悬停、键盘聚焦、翻译进行中），由应用决定 |
| `actionsTestID` | `string` | — |  |
| `compact` | `boolean` | — | 窄消息流（右栏服务记录）：不出工具条（操作走右键菜单） |
| `leading` | `JSX.Element` | — | 气泡旁的小件（发送失败的感叹号）：在气泡靠消息区中间的一侧、与气泡底对齐。送达状态放进气泡右下角（ChatBubble status），不走这里 |
| `children` * | `JSX.Element` | — | 气泡（ChatBubble）或撤回占位这类替代内容 |
| `below` | `JSX.Element` | — | 气泡下方、页脚上方（译文、发送失败说明） |
| `footer` | `JSX.Element` | — | 最下一行（质检标签这类挂在消息上的标记） |
| `pending` | `boolean` | — | 发送中，在辅助功能树标为忙碌，送达状态由气泡里的 ChatDeliveryIndicator 呈现 |
| `highlighted` | `'flash' \| 'current' \| 'hit' \| null` | — | 定位（flash）：贴着气泡外沿画一圈淡入淡出的品牌描边；搜索当前命中（current）、其余命中（hit）：整行底色 |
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
| `first` | `boolean` | — | 在一组里的位置（Telegram 的成组圆角）：外侧一律大圆角；组内相邻的气泡在发送方那一侧（对方左、我方右）的角收小，连成一串。 first：组首，发送方一侧的上角保持大圆角；last：组尾，发送方一侧的下角接尾巴。都不给是单独一条普通气泡（没有尾巴，通话转写这类用） |
| `last` | `boolean` | — |  |
| `variant` | `'filled' \| 'attachment' \| 'compact' \| 'media'` | `'filled'` | filled（默认）是左右气泡：对方 bubble-other 底（浅色是 iMessage 那种浅灰），我方 bubble-self 底（页面底叠一点品牌色）；消息流不铺底色； attachment 放文件行、音视频、卡片消息：同 filled 的底与内边距，内容直接就是气泡内容（不再嵌一层卡片），时间单独一行靠右； compact 缩小纵向内边距并保留 1pt 描边；media 用在单张图片：图片放进同色气泡里，四周 4 的窄边、同心圆角，组尾的尾巴长在外层气泡上 |
| `author` | `string` | — | 组首气泡第一行的名字（半粗）；组内其余气泡不给 |
| `authorTestID` | `string` | — |  |
| `authorColor` | `ColorToken` | — | 名字的颜色，一人一色（Telegram）：应用按人的稳定 id 从人名色板取（同字母头像的取号）。 不给时按一侧取 bubble-other-accent / bubble-self-accent |
| `authorTag` | `string` | — | 名字后的发送方角色，写成「名字 · AI」：只给靠左右位置和气泡底色分不出来的角色（AI、系统这类和坐席同在我方一侧、不是真人坐席的）， 客户、坐席不写（位置和底色已经说清楚，再写一遍是重复信息）。只跟着 author 显示；角色由应用按发送方枚举给，不按名字推断 |
| `authorTagTestID` | `string` | — |  |
| `quote` | `JSX.Element` | — | 引用块（ChatReplyReference）：在名字之后、正文之上，单独占一行、撑满气泡的内容宽；气泡右下角的时间只跟正文排，不挂在引用块旁边。 没有引用时不给（给了就留出与正文的间距） |
| `current` | `boolean` | — | 当前句。传入后切换时保留相同的描边宽度 |
| `onPress` | `() => void` | — | 提供时可用鼠标、Return 或 Space 激活 |
| `accessibilityLabel` | `string` | — |  |
| `tooltip` | `string` | — |  |
| `borderClass` | `string` | `'border-border'` | 描边颜色类（如质检命中 `border-destructive`）：给了就沿气泡边描这一圈。描边画在气泡边上、不占位， 不改气泡尺寸，结果晚到也不重排；compact 本来就有描边，只换颜色 |
| `time` | `string` | — | 气泡右下角的小号时间（应用格式化，如「18:06」）：正文放得下就和最后一行并排，放不下换到下一行靠右，不会压住正文； 单张图片（media）浮在图片右下角的暗底上；attachment 单独一行靠右 |
| `timeTooltip` | `string` | — | 时间的悬停提示（完整时间，含秒） |
| `timeTestID` | `string` | — |  |
| `status` | `JSX.Element` | — | 跟在时间后面的送达状态（ChatDeliveryIndicator size="sm"），只给我方消息 |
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
| `size` | `'sm' \| 'md'` | — | sm 用在气泡右下角、跟在时间后面（图标 14）；默认 md（图标 16） |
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
