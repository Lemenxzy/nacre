# 聊天消息

> 用 ChatMessage 排列双方的消息行，用 ChatBubble 包裹正文。ChatDeliveryIndicator 显示我方消息的送达或重试状态，ChatCollapsibleMessage 按排版后的高度折叠长正文。

状态：experimental · 组件：ChatMessage、ChatBubble、ChatDeliveryIndicator、ChatCollapsibleMessage

## 引入

```tsx
import { ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage } from 'nacre/chat'
```

## 成组的消息与操作

桌面组首在气泡上方显示作者和时刻，对方头像占左侧一列。把指针移到第二条问题或用键盘聚焦它，时刻和回复按钮会出现在气泡外侧。actionsVisible 由应用控制。送达状态放在 leading，pending 向读屏报告忙碌。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, IconButton, LongPressMenu, TEXT_SIZE, TOUCH } from 'nacre'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, ChatTimeDivider, chatTextClass } from 'nacre/chat'

export function ChatMessageUsage() {
  const customer = () => '陈智源'
  const agent = () => '林嘉怡'
  const question = () => '结果什么时候公布？'
  const reply = () => '回复'
  const hovered = signal(false)
  const focused = signal(false)
  const quoting = signal(false)
  const earlier = (side: 'incoming' | 'outgoing', time: string, body: string, afterSeparator = false) => (
    <ChatMessage side={side} first afterSeparator={afterSeparator} inset={21} meta={time} author={side === 'incoming' ? customer() : agent()}
      avatar={side === 'incoming' ? <Avatar person size={32} name={customer()} /> : undefined}
      leading={side === 'outgoing' ? <ChatDeliveryIndicator status="read" label="已读" /> : undefined}>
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
      <If when={TOUCH} else={<ChatDatePill label="今天" />}>
        <ChatTimeDivider testID="demo-chat-time" label="10:32" />
      </If>
      {earlier('incoming', '10:32', '您好，我昨天提交了新股申购。在哪里看进度？', true)}
      {earlier('outgoing', '10:33', '打开申购记录，点进这笔申请就能看到进度。')}
      <If when={TOUCH}><ChatTimeDivider label="10:42" /></If>
      <ChatMessage testID="demo-chat-in-1" side="incoming" first afterSeparator={TOUCH} inset={21} avatar={<Avatar name={customer()} person size={32} />} author={customer()} meta="10:42" metaTestID="demo-chat-header-time">
        <ChatBubble side="incoming" first>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>那中签率大概多少？</Text>
        </ChatBubble>
      </ChatMessage>
      {TOUCH
        ? <LongPressMenu scrim={false} inverse items={() => [{ label: reply(), icon: 'reply', onSelect: () => quoting.set(true) }]}>{questionRow}</LongPressMenu>
        : questionRow()}
      <ChatMessage testID="demo-chat-out-1" side="outgoing" first inset={21} author={agent()} meta="10:43" leading={<ChatDeliveryIndicator status="read" label="已读" />}>
        <ChatBubble side="outgoing" first>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>中签结果一般在上市前一个交易日晚上公布</Text>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-chat-out-2" side="outgoing" inset={21} pending leading={<ChatDeliveryIndicator status="sending" label="发送中" />}>
        <ChatBubble side="outgoing">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>稍后我把链接发给您</Text>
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

## 示例

### 可跳转的当前句

在通话转写中，用 compact 和 current 标示正在播放的一句。气泡可用指针、Return 或 Space 激活，切换句子会保留描边宽度。

手机：点按可选择当前句，compact 保留 1pt 描边。

```tsx
import { Text, signal } from 'nsh'
import { TEXT_SIZE } from 'nacre'
import { ChatBubble, chatTextClass } from 'nacre/chat'

export function ChatCurrentBubble() {
  const current = signal(false)
  const label = () => '我帮您查看记录'
  return (
    <ChatBubble testID="demo-current-bubble" side="outgoing" variant="compact" current={current()}
      accessibilityLabel={label()} onPress={() => current.update((value) => !value)}>
      <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing', current())}`}>{label()}</Text>
    </ChatBubble>
  )
}
```

### 气泡表面

组首气泡收小发送方一侧的上角。桌面我方气泡默认用专属底色和浅品牌描边，可用 borderClass 标示质检命中。单张图片使用 media，让图片铺满气泡。

手机：手机我方普通气泡默认用品牌实底，正文颜色用 chatTextClass(side)。

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE } from 'nacre'
import { ChatBubble, chatTextClass } from 'nacre/chat'

export function ChatMessageBubbles() {
  const text = (side: 'incoming' | 'outgoing', s: string) => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{s}</Text>
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ChatBubble side="incoming" first>{text('incoming', '对方 · 组首')}</ChatBubble>
      <ChatBubble side="incoming">{text('incoming', '对方 · 组内')}</ChatBubble>
      <ChatBubble side="outgoing" first>{text('outgoing', '我方 · 组首')}</ChatBubble>
      <ChatBubble side="outgoing">{text('outgoing', '我方 · 组内')}</ChatBubble>
      <ChatBubble testID="demo-bubble-border" side="outgoing" borderClass="border-destructive">{text('outgoing', '换描边（质检命中）')}</ChatBubble>
    </View>
  )
}
```

### 折叠长正文

排版超过 maxHeight 才出现展开按钮。默认上限为 240pt，本例桌面用 60pt、手机用 72pt。应用按消息标识保存 open，复用列表行后仍能恢复展开状态。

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
          showMoreLabel="展开全文"
          showLessLabel="收起"
        >
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>
            我上周三通过 FPS 入金 5 万港币，银行那边显示已经扣款，但 App 里一直没到账。客服说一般 1–3 个工作日，现在已经第 5 天了。期间我还提交过一次工单，编号 T0123，回复说在核实。想确认三件事：第一，资金现在在哪一步；第二，如果入金失败，会原路退回还是需要我再操作；第三，这几天里我挂的港股孖展订单会不会因为资金没到账被取消。另外我下周要出差，能不能先把进度发到我的邮箱。
          </Text>
        </ChatCollapsibleMessage>
      </ChatBubble>
    </View>
  )
}
```

### 送达与重试

发送中显示加载图标，已发送为单勾，已送达为灰色双勾，已读为成功色双勾。失败显示红色警告图标；提供 onRetry 且允许重试时可以激活。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre'
import { ChatDeliveryIndicator } from 'nacre/chat'
import type { ChatDeliveryStatus } from 'nacre/chat'

export function ChatMessageDelivery() {
  const retried = signal(0)
  const label = (status: ChatDeliveryStatus) =>
    status === 'sending' ? '发送中' : status === 'sent' ? '已发送' : status === 'delivered' ? '已送达' : '已读'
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
          label="发送失败"
          retryLabel="重试"
          onRetry={() => retried.update((n) => n + 1)}
        />
        <Text testID="demo-delivery-retried" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$重试 ${retried()}`}</Text>
      </View>
      <Button size="xs" variant="ghost" onPress={() => retried.set(0)}>
        清零
      </Button>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦消息行，再移到工具条中的操作；焦点位于行内时保持工具条可见 |
| Return / Shift+F10 | 桌面工作台在行聚焦时绑定这两个快捷键，打开该消息的操作菜单 |
| Space / Return | 激活已聚焦的折叠、重试或可选择的气泡 |

## 无障碍

- 给可聚焦的消息行提供能辨认该条消息的 accessibilityLabel。
- 成功和发送中的状态读 label，失败优先读 retryLabel。
- 只有新消息挂载时传 animate，减少动态效果的系统设置会关闭入场动效。

## 该用 / 不该用

**该用**

- 由应用判断发送方、分组和送达状态
- 分隔后第一条同时传 first 和 afterSeparator
- 用 below 装译文或失败说明，用 footer 装质检标签

**不该用**

- 在每条消息的 footer 重复发送时刻
- 给历史补页重新播放入场动效
- 把消息操作限制在鼠标悬停时

## API

### ChatMessage

| 属性 | 类型 | 默认 | 说明 |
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

\* 必填

### ChatBubble

| 属性 | 类型 | 默认 | 说明 |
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

\* 必填

### ChatDeliveryIndicator

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `status` * | `ChatDeliveryStatus` | — |  |
| `label` * | `string` | — | 状态说明（读屏名与悬停提示）：「发送中」「已发送」「已读」；失败时是失败原因 |
| `onRetry` | `() => void` | — | 失败时点了重发；不给或 retryDisabled 时不可点，但红色标识仍是实色（不跟着淡到 40%） |
| `retryDisabled` | `boolean` | — |  |
| `retryLabel` | `string` | — | 失败钮的读屏名，如「重试」 |
| `testID` | `string` | — |  |

\* 必填

### ChatCollapsibleMessage

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — | 是否展开（受控：应用按消息 key 记住，列表复用格子时不丢） |
| `onOpenChange` * | `(open: boolean) => void` | — |  |
| `maxHeight` | `number` | `240` | 收起时最多露出的高度（pt），默认 240（约 12 行正文）；内容不超过它就不出「展开」 |
| `showMoreLabel` * | `string` | — | 「展开全文」 |
| `showLessLabel` * | `string` | — | 「收起」 |
| `testID` | `string` | — | 根节点；切换钮是 `${testID}-toggle` |
| `children` * | `JSX.Element` | — | 正文（纯文本或 Markdown 视图）；不放图片与附件 |

\* 必填

## 相关

- 回复引用（chat-reply）
- 消息时间线（chat-timeline）
- 头像 Avatar（avatar）
