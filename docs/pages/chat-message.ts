import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'chat-message',
  title: '聊天消息',
  summary: '用 ChatMessage 排列双方的消息行（对方在左、我方在右的气泡，两端一致），用 ChatBubble 包裹正文。ChatDeliveryIndicator 显示我方消息的送达或重试状态，ChatCollapsibleMessage 按排版后的高度折叠长正文。',
  status: 'experimental',
  components: ['ChatMessage', 'ChatBubble', 'ChatDeliveryIndicator', 'ChatCollapsibleMessage'],
  usage: { wide: true, layout: 'thread', fn: 'ChatMessageUsage', title: '成组的消息与操作', description: '左右气泡（Telegram / WhatsApp）：对方在左、我方在右。同一发送方的连续消息成组：名字只写在组首气泡的第一行，只写名字（ChatBubble author）；客户、坐席靠左右位置与底色区分，不再标角色，只有 AI、系统这类和坐席同在一侧、不是真人坐席的，名字后标「名字 · AI」（authorTag，由应用按发送方枚举给），名字按人取色（authorColor，同首字头像的色板）。头像两侧都画在组尾、底边贴组尾气泡，组尾气泡带尾巴，组内气泡发送方一侧的角收小连成一串、间距 2。组里的图片和文件同样是组内的一只气泡，左缘与组内其他气泡对齐。气泡最宽占消息区的 2/3、封顶 520（窗口窄时按比例缩），头像离气泡 12（尾尖到头像留 6）；名字写不写由应用定（同一侧接着还是同一个人时不写）；紧跟日期、未读线、系统行的组首传 afterSeparator，不再叠组间距。悬停工具条贴在那只气泡的外侧（放不下时不出，操作走右键菜单）。每个气泡右下角有自己的时刻（ChatBubble time），我方的送达状态（ChatDeliveryIndicator size="sm"）跟在时刻后面（ChatBubble status）：短消息与正文同一行，放不下折到下一行靠右。把指针移到第二条问题或用键盘聚焦它，气泡外侧出现只有图标钮的工具条（不放时刻和送达状态）。actionsVisible 由应用控制，pending 向读屏报告忙碌。', touch: '手机同样是左右气泡，头像只在对方组的第一条，只在我方组首显示作者。组头不写时刻，气泡右下角照样有时刻与送达状态，没有悬停工具条。长按第二条问题可回复。' },
  examples: [
    { fn: 'ChatCurrentBubble', title: '可跳转的当前句', description: '在通话转写中，用 compact 和 current 标示正在播放的一句。气泡可用指针、Return 或 Space 激活，切换句子会保留描边宽度。', touch: '点按可选择当前句，compact 保留 1pt 描边。' },
    { fn: 'ChatMessageBubbles', title: '气泡表面', description: 'filled（默认）是左右气泡：对方 bubble-other 底，我方 bubble-self 底；成组时发送方一侧的角在组内收小，组尾那只带尾巴。borderClass（如质检命中）沿气泡边描一圈，不占位，结果晚到也不重排。attachment 放文件行、音视频和卡片消息：内容直接排在气泡底上（不再嵌卡片），时间单独一行靠右。time / status 画在气泡右下角。单张图片用 media：图片放进同色气泡里，四周 4 的窄边，按同心圆角裁剪（外层减 4），名字、引用在图片上方，组尾的尾巴长在外层气泡上。plain 已弃用，等同 filled。', touch: '手机与桌面同色：我方品牌浅色底，深色模式下是暗品牌色配浅字；正文颜色用 chatTextClass(side)。' },
    { fn: 'ChatMessageCollapsible', title: '折叠长正文', description: '排版超过 maxHeight 才出现展开按钮。默认上限为 240pt，本例桌面用 60pt、手机用 72pt。应用按消息标识保存 open，复用列表行后仍能恢复展开状态。' },
    { fn: 'ChatMessageDelivery', title: '送达与重试', description: '发送中显示加载图标，已发送为单勾，已送达为灰色双勾，已读为成功色双勾。失败显示红色警告图标；提供 onRetry 且允许重试时可以激活。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦消息行，再移到工具条中的操作；焦点位于行内时保持工具条可见' },
    { keys: 'Return / Shift+F10', action: '桌面端应用在行聚焦时绑定这两个快捷键，打开该消息的操作菜单' },
    { keys: 'Space / Return', action: '激活已聚焦的折叠、重试或可选择的气泡' },
  ],
  a11y: ['给可聚焦的消息行提供能辨认该条消息的 accessibilityLabel。', '成功和发送中的状态读 label，失败优先读 retryLabel。', '只有新消息挂载时传 animate，减少动态效果的系统设置会关闭入场动效。'],
  dos: ['由应用判断发送方、分组和送达状态', '分隔后第一条同时传 first 和 afterSeparator', '用 below 装译文或失败说明，用 footer 装质检标签'],
  donts: ['在每条消息的 footer 重复发送时刻', '给历史补页重新播放入场动效', '把消息操作限制在鼠标悬停时'],
  related: ['chat-reply', 'chat-timeline', 'avatar'],
  en: {
    title: 'Chat messages',
    summary: 'Lay out incoming and outgoing rows with ChatMessage (incoming bubbles on the left, outgoing on the right, on every platform) and wrap their contents in ChatBubble. ChatDeliveryIndicator shows delivery and retry states. ChatCollapsibleMessage folds long text based on its rendered height.',
    examples: {
      ChatMessageUsage: { title: 'Grouped messages and actions', description: 'Left and right bubbles, as in Telegram and WhatsApp: incoming on the left, outgoing on the right. Consecutive messages from one sender form a group. The name appears only on the first line of the group’s first bubble, as the name alone (ChatBubble author). Position and fill already tell clients from agents, so those get no role label; only senders that share the agent side but aren’t human agents, such as AI or the system, get one, as “name · AI” (authorTag; the app derives it from the sender type), colored per person (authorColor, the same palette as initials avatars). Avatars on both sides sit at the bottom of the group’s last bubble, which also carries the tail. Inside a group, corners on the sender’s side tighten so the bubbles read as one chain, 2pt apart. Images and files in a group are bubbles of that group and share its left edge. Bubbles take at most two thirds of the message area, capped at 520 and shrinking with narrow windows, and the avatar sits 12 away (6 from the tail tip). The app decides whether a group head shows the name (not when the same person continues on that side). A group head right after a date, unread line or system line passes afterSeparator so the group gap is not added twice. The hover toolbar sits just outside that bubble and stays hidden when it does not fit (the context menu still has every action). Each bubble shows its own time in the bottom-right corner (ChatBubble time), followed by delivery for outgoing messages (ChatDeliveryIndicator size="sm" in ChatBubble status): beside the text when it fits, otherwise on the next line, aligned right. Hover or focus the second question to reveal an icon-only toolbar beside the bubble; it never repeats the time or delivery. The app controls actionsVisible. Set pending while sending to announce the row as busy.', touch: 'Touch devices use the same left and right bubbles: the avatar appears on the first incoming message of a group and only outgoing group headers show an author. Group headers omit the time, but bubbles still show time and delivery in the bottom-right corner; there is no hover toolbar. Long-press the second question to reply.' },
      ChatCurrentBubble: { title: 'Seekable current line', description: 'In a call transcript, use compact and current to identify the playing line. Activate a bubble with a pointer, Return or Space. Switching lines preserves the border width.', touch: 'Tap to select the current line. The compact bubble keeps a 1pt border.' },
      ChatMessageBubbles: { title: 'Bubble surfaces', description: 'filled (the default) draws left and right bubbles: bubble-other for incoming and bubble-self for outgoing. In a group, corners on the sender’s side tighten and the last bubble carries the tail. borderClass (such as a quality review flag) traces the bubble edge without taking space, so a late result does not rewrap the text. attachment holds file rows, audio, video and card messages directly on the bubble, with the time on its own line at the right. time and status sit in the bottom-right corner. Use media for a single image: the image sits inside a bubble of the same fill with a 4pt inset, clipped to concentric corners (the outer radius minus 4). The name and quote go above the image, and the tail of the last bubble grows from the outer bubble. plain is deprecated and draws as filled.', touch: 'Touch devices use the same colors as desktop: a brand tint for outgoing bubbles, a dark brand color with light text in Dark Mode. Apply chatTextClass(side) to the text.' },
      ChatMessageCollapsible: { title: 'Folding long text', description: 'The expand button appears when the laid-out content exceeds maxHeight. The default is 240pt. This example uses 60pt on desktop and 72pt on touch devices. Store open by message ID so recycled list rows can restore their state.' },
      ChatMessageDelivery: { title: 'Delivery and retry', description: 'Sending shows a loader, sent a single check, delivered two gray checks and read two success-colored checks. A red warning marks a failed send. It can be activated when onRetry is provided and retry is enabled.' },
    },
    keyboard: ['Focus a message row, then move to its actions. Keep the toolbar visible while focus is inside the row', 'The desktop workbench binds these keys on a focused row to open its message menu', 'Activate the focused expand, retry or selectable bubble control'],
    a11y: ['Give a focusable row an accessibilityLabel that identifies the message.', 'Delivery states announce label. A failed send uses retryLabel when provided.', 'Pass animate only when mounting newly arrived messages. Reduce Motion suppresses their entrance.'],
    dos: ['Let the app determine the sender, grouping and delivery state', 'Pass first and afterSeparator immediately after a divider', 'Use below for translations or failure details and footer for quality review labels'],
    donts: ['Repeat the timestamp in every footer', 'Animate paged-in history as new messages', 'Make message actions reachable only on hover'],
  },
}
