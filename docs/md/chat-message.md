# 聊天消息

> 用 ChatMessage 排列双方的消息行（对方在左、我方在右的气泡，两端一致），用 ChatBubble 包裹正文。ChatDeliveryIndicator 显示我方消息的送达或重试状态，ChatCollapsibleMessage 按排版后的高度折叠长正文。

状态：experimental · 组件：ChatMessage、ChatBubble、ChatDeliveryIndicator、ChatCollapsibleMessage

## 引入

```tsx
import { ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage } from 'nacre/chat'
```

## 成组的消息与操作

左右气泡（Telegram / WhatsApp）：对方在左、我方在右。同一发送方的连续消息成组：名字只写在组首气泡的第一行，只写名字（ChatBubble author）；客户、坐席靠左右位置与底色区分，不再标角色，只有 AI、系统这类和坐席同在一侧、不是真人坐席的，名字后标「名字 · AI」（authorTag，由应用按发送方枚举给），名字按人取色（authorColor，同首字头像的色板）。头像两侧都画在组尾、底边贴组尾气泡，组尾气泡带尾巴，组内气泡发送方一侧的角收小连成一串、间距 2。组里的图片和文件同样是组内的一只气泡，左缘与组内其他气泡对齐。气泡最宽占消息区的 2/3、封顶 520（窗口窄时按比例缩），头像离气泡 12（尾尖到头像留 6）；名字写不写由应用定（同一侧接着还是同一个人时不写）；紧跟日期、未读线、系统行的组首传 afterSeparator，不再叠组间距。悬停工具条贴在那只气泡的外侧（放不下时不出，操作走右键菜单）。每个气泡右下角有自己的时刻（ChatBubble time），我方的送达状态（ChatDeliveryIndicator size="sm"）跟在时刻后面（ChatBubble status）：短消息与正文同一行，放不下折到下一行靠右。把指针移到第二条问题或用键盘聚焦它，气泡外侧出现只有图标钮的工具条（不放时刻和送达状态）。actionsVisible 由应用控制，pending 向读屏报告忙碌。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, IconButton, LongPressMenu, TEXT_SIZE, TOUCH } from 'nacre'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre/chat'

export function ChatMessageUsage() {
  const customer = () => '陈智源'
  const agent = () => '林嘉怡'
  const question = () => '结果什么时候公布？'
  const reply = () => '回复'
  const hovered = signal(false)
  const focused = signal(false)
  const quoting = signal(false)
  const read = () => <ChatDeliveryIndicator size="sm" status="read" label="已读" />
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
      <ChatDatePill testID="demo-chat-date" label="今天" />
      {earlier('incoming', '10:32', '您好，我昨天提交了新股申购。在哪里看进度？', true)}
      {earlier('outgoing', '10:33', '打开申购记录，点进这笔申请就能看到进度。')}
      {/* 一组两条：名字只在组首气泡里，头像与尾巴只在组尾 */}
      <ChatMessage testID="demo-chat-in-1" side="incoming" first inset={21}>
        <ChatBubble testID="demo-chat-in-1-bubble" side="incoming" first author={customer()} authorTestID="demo-chat-in-1-author" time="10:42">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>那中签率大概多少？</Text>
        </ChatBubble>
      </ChatMessage>
      {TOUCH
        ? <LongPressMenu scrim={false} inverse items={() => [{ label: reply(), icon: 'reply', onSelect: () => quoting.set(true) }]}>{questionRow}</LongPressMenu>
        : questionRow()}
      <ChatMessage testID="demo-chat-out-1" side="outgoing" first inset={21}>
        <ChatBubble testID="demo-chat-out-1-bubble" side="outgoing" first author={agent()} time="10:43" timeTestID="demo-chat-out-1-time" status={<ChatDeliveryIndicator testID="demo-chat-out-1-status" size="sm" status="read" label="已读" />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>中签结果一般在上市前一个交易日晚上公布</Text>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-chat-out-2" side="outgoing" last inset={21} pending avatar={<Avatar testID="demo-chat-out-avatar" size={32} name={agent()} self />}>
        <ChatBubble testID="demo-chat-out-2-bubble" side="outgoing" last time="10:43" status={<ChatDeliveryIndicator size="sm" status="sending" label="发送中" />}>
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

filled（默认）是左右气泡：对方 bubble-other 底，我方 bubble-self 底；成组时发送方一侧的角在组内收小，组尾那只带尾巴。borderClass（如质检命中）沿气泡边描一圈，不占位，结果晚到也不重排。attachment 放文件行、音视频和卡片消息：内容直接排在气泡底上（不再嵌卡片），时间单独一行靠右。time / status 画在气泡右下角。单张图片用 media：图片放进同色气泡里，四周 4 的窄边，按同心圆角裁剪（外层减 4），名字、引用在图片上方，组尾的尾巴长在外层气泡上。plain 已弃用，等同 filled。

手机：手机与桌面同色：我方品牌浅色底，深色模式下是暗品牌色配浅字；正文颜色用 chatTextClass(side)。

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE } from 'nacre'
import { ChatBubble, ChatDeliveryIndicator, chatTextClass } from 'nacre/chat'

export function ChatMessageBubbles() {
  const text = (side: 'incoming' | 'outgoing', s: string, variant?: 'attachment') => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side, false, variant)}`}>{s}</Text>
  return (
    <View class="flex-row flex-wrap items-start gap-4 p-3">
      <ChatBubble testID="demo-bubble-in" side="incoming" first last author="陈智源">{text('incoming', '对方 · 白底带尾巴')}</ChatBubble>
      <ChatBubble testID="demo-bubble-out" side="outgoing" first last time="10:43" status={<ChatDeliveryIndicator size="sm" status="read" label="已读" />}>{text('outgoing', '我方 · 品牌色调')}</ChatBubble>
      <ChatBubble testID="demo-bubble-border" side="outgoing" borderClass="border-destructive">{text('outgoing', '描边（质检命中）')}</ChatBubble>
      <ChatBubble testID="demo-bubble-attachment" variant="attachment" side="incoming" time="10:44">{text('incoming', 'attachment · 嵌在气泡里的附件卡', 'attachment')}</ChatBubble>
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
| Return / Shift+F10 | 桌面端应用在行聚焦时绑定这两个快捷键，打开该消息的操作菜单 |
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

\* 必填

### ChatBubble

| 属性 | 类型 | 默认 | 说明 |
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

\* 必填

### ChatDeliveryIndicator

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `status` * | `ChatDeliveryStatus` | — |  |
| `label` * | `string` | — | 状态说明（读屏名与悬停提示）：「发送中」「已发送」「已读」；失败时是失败原因 |
| `onRetry` | `() => void` | — | 失败时点了重发；不给或 retryDisabled 时不可点，但红色标识仍是实色（不跟着淡到 40%） |
| `retryDisabled` | `boolean` | — |  |
| `retryLabel` | `string` | — | 失败钮的读屏名，如「重试」 |
| `size` | `'sm' \| 'md'` | — | sm 用在气泡右下角、跟在时间后面（图标 14）；默认 md（图标 16） |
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
