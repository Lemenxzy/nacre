import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'chat-message',
  title: '聊天消息',
  summary: '用 ChatMessage 排列双方的消息行，用 ChatBubble 包裹正文。ChatDeliveryIndicator 显示我方消息的送达或重试状态，ChatCollapsibleMessage 按排版后的高度折叠长正文。',
  status: 'experimental',
  components: ['ChatMessage', 'ChatBubble', 'ChatDeliveryIndicator', 'ChatCollapsibleMessage'],
  usage: { wide: true, layout: 'thread', fn: 'ChatMessageUsage', title: '成组的消息与操作', description: '桌面组首在气泡上方显示作者和时刻，对方头像占左侧一列。把指针移到第二条问题或用键盘聚焦它，时刻和回复按钮会出现在气泡外侧。actionsVisible 由应用控制。送达状态放在 leading，pending 向读屏报告忙碌。', touch: '手机保留对方头像列，只在我方组首显示作者。时间由消息流分隔显示，行上隐藏时刻和悬停工具条。长按第二条问题可回复，送达状态留在我方气泡旁。' },
  examples: [
    { fn: 'ChatCurrentBubble', title: '可跳转的当前句', description: '在通话转写中，用 compact 和 current 标示正在播放的一句。气泡可用指针、Return 或 Space 激活，切换句子会保留描边宽度。', touch: '点按可选择当前句，compact 保留 1pt 描边。' },
    { fn: 'ChatMessageBubbles', title: '气泡表面', description: '组首气泡收小发送方一侧的上角。桌面我方气泡默认用专属底色和浅品牌描边，可用 borderClass 标示质检命中。单张图片使用 media，让图片铺满气泡。', touch: '手机我方普通气泡默认用品牌实底，正文颜色用 chatTextClass(side)。' },
    { fn: 'ChatMessageCollapsible', title: '折叠长正文', description: '排版超过 maxHeight 才出现展开按钮。默认上限为 240pt，本例桌面用 60pt、手机用 72pt。应用按消息标识保存 open，复用列表行后仍能恢复展开状态。' },
    { fn: 'ChatMessageDelivery', title: '送达与重试', description: '发送中显示加载图标，已发送为单勾，已送达为灰色双勾，已读为成功色双勾。失败显示红色警告图标；提供 onRetry 且允许重试时可以激活。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦消息行，再移到工具条中的操作；焦点位于行内时保持工具条可见' },
    { keys: 'Return / Shift+F10', action: '桌面工作台在行聚焦时绑定这两个快捷键，打开该消息的操作菜单' },
    { keys: 'Space / Return', action: '激活已聚焦的折叠、重试或可选择的气泡' },
  ],
  a11y: ['给可聚焦的消息行提供能辨认该条消息的 accessibilityLabel。', '成功和发送中的状态读 label，失败优先读 retryLabel。', '只有新消息挂载时传 animate，减少动态效果的系统设置会关闭入场动效。'],
  dos: ['由应用判断发送方、分组和送达状态', '分隔后第一条同时传 first 和 afterSeparator', '用 below 装译文或失败说明，用 footer 装质检标签'],
  donts: ['在每条消息的 footer 重复发送时刻', '给历史补页重新播放入场动效', '把消息操作限制在鼠标悬停时'],
  related: ['chat-reply', 'chat-timeline', 'avatar'],
  en: {
    title: 'Chat messages',
    summary: 'Lay out incoming and outgoing rows with ChatMessage and wrap their contents in ChatBubble. ChatDeliveryIndicator shows delivery and retry states. ChatCollapsibleMessage folds long text based on its rendered height.',
    examples: {
      ChatMessageUsage: { title: 'Grouped messages and actions', description: 'The first desktop row puts the author and time above the bubble. Incoming messages reserve an avatar column. Hover or focus the second question to reveal its time and reply button beside the bubble. The app controls actionsVisible. Put delivery in leading and set pending while sending to announce the row as busy.', touch: 'On touch devices, incoming messages reserve an avatar column and only outgoing group headers show an author. Timestamps belong in timeline dividers. Long-press the second question to reply. Delivery remains beside the outgoing bubble.' },
      ChatCurrentBubble: { title: 'Seekable current line', description: 'In a call transcript, use compact and current to identify the playing line. Activate a bubble with a pointer, Return or Space. Switching lines preserves the border width.', touch: 'Tap to select the current line. The compact bubble keeps a 1pt border.' },
      ChatMessageBubbles: { title: 'Bubble surfaces', description: 'The first bubble tightens the top corner on the sender’s side. Desktop outgoing bubbles use a distinct fill and a subtle brand border. Override borderClass for cases such as a quality review flag. Use media for a single image that fills the bubble.', touch: 'Filled outgoing bubbles use the solid brand color by default. Apply chatTextClass(side) to the text.' },
      ChatMessageCollapsible: { title: 'Folding long text', description: 'The expand button appears when the laid-out content exceeds maxHeight. The default is 240pt. This example uses 60pt on desktop and 72pt on touch devices. Store open by message ID so recycled list rows can restore their state.' },
      ChatMessageDelivery: { title: 'Delivery and retry', description: 'Sending shows a loader, sent a single check, delivered two gray checks and read two success-colored checks. A red warning marks a failed send. It can be activated when onRetry is provided and retry is enabled.' },
    },
    keyboard: ['Focus a message row, then move to its actions. Keep the toolbar visible while focus is inside the row', 'The desktop workbench binds these keys on a focused row to open its message menu', 'Activate the focused expand, retry or selectable bubble control'],
    a11y: ['Give a focusable row an accessibilityLabel that identifies the message.', 'Delivery states announce label. A failed send uses retryLabel when provided.', 'Pass animate only when mounting newly arrived messages. Reduce Motion suppresses their entrance.'],
    dos: ['Let the app determine the sender, grouping and delivery state', 'Pass first and afterSeparator immediately after a divider', 'Use below for translations or failure details and footer for quality review labels'],
    donts: ['Repeat the timestamp in every footer', 'Animate paged-in history as new messages', 'Make message actions reachable only on hover'],
  },
}
