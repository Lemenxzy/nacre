import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'chat-message',
  title: '消息 ChatMessage',
  summary: '消息流里的一行：ChatMessage 管左右排布、头像列、作者、组间距与行状态，ChatBubble 是气泡表面，ChatDeliveryIndicator 是我方消息的送达状态。只管外观，谁在哪一侧、是否成组、能不能重发由应用决定（参照 coss Chat UI）。',
  status: 'experimental',
  components: ['ChatMessage', 'ChatBubble', 'ChatDeliveryIndicator', 'ChatCollapsibleMessage'],
  usage: { fn: 'ChatMessageUsage', title: '用法', description: '对方在左、留一列头像宽；我方在右。一组的第一条（first）带头像或作者、上方 24 的组间距，组内只留 8。送达状态放在 leading，发送中显示进度标记，pending 向读屏报告忙碌。' },
  examples: [
    { fn: 'ChatCurrentBubble', title: '可跳转的当前句', description: 'compact 保持 1pt 描边；按下、Return 或 Space 可选择当前句。播放位置由调用方控制。', touch: 'compact 保持 1pt 描边；点按可选择当前句。' },
    { fn: 'ChatMessageBubbles', title: '气泡', description: '组首的气泡在发送方一侧的上角收小（尖角）；我方实底带浅品牌描边。borderClass 替换描边颜色（质检命中这类业务描边由应用给），media 变体给单张图片用。' },
    { fn: 'ChatMessageCollapsible', title: '长消息折叠', description: 'ChatCollapsibleMessage：正文排完超过 maxHeight（默认 240，约 12 行；示例 60）才收起并出「展开全文」，按渲染高度判断、不截断 Markdown 源。展开状态是受控的，应用按消息 key 记住（列表复用格子不丢）。' },
    { fn: 'ChatMessageDelivery', title: '送达状态', description: '发送中转圈、已发送单勾、已送达灰双勾、已读成功色双勾、失败红色感叹号（可点重发）。不可重发时感叹号仍是实色，不跟着淡掉。' },
  ],
  keyboard: [
    { keys: 'Space / Return', action: '在「展开全文」上：展开 / 收起长消息' },
    { keys: 'Tab', action: 'focusable 的消息行可聚焦，显示内描焦点环；应用在 onFocus 里绑 ⏎ 打开消息菜单' },
    { keys: 'Space / Return', action: '在失败的送达状态上：重发' },
  ],
  a11y: [
    '整行可聚焦时给 accessibilityLabel（「陈智源 的消息」）。',
    '送达状态读 label（「已读」）；失败时读 retryLabel，悬停看失败原因。',
    '新到消息才传 animate，历史与补页不播入场；系统「减少动态效果」时不播。',
  ],
  dos: ['分组由应用算（同一发送者连续消息），传 first', '日期胶囊、未读线之后的第一条传 afterSeparator', '状态从业务映射到五种之一，不凭空推「已送达」'],
  donts: ['把业务等级（质检）做成气泡的属性', '给历史消息播入场', '只靠悬停露出消息操作（键盘也要能打开）'],
  related: ['chat-reply', 'chat-timeline', 'avatar'],
  en: {
    title: 'ChatMessage',
    summary: 'A row in a conversation: ChatMessage lays out the side, avatar column, author, group spacing and row state; ChatBubble is the bubble surface; ChatDeliveryIndicator is the delivery state of your own messages. They only draw: which side a message is on, whether it groups and whether it can be resent are the app’s call (after coss Chat UI).',
    examples: {
      ChatCurrentBubble: { title: 'Seekable current line', description: 'Compact bubbles reserve their border when the active line changes. Activate by pointer, Return or Space; the caller owns playback position.', touch: 'compact keeps the 1 pt outline; tap to select the current sentence.' },
      ChatMessageUsage: { title: 'Usage', description: 'Incoming messages sit on the left with a column for the avatar; outgoing ones on the right. The first of a group (first) carries the avatar or author and a 24pt group gap above; grouped ones keep 8. Show the delivery indicator in leading. While sending, pending marks the row as busy for assistive technology.' },
      ChatMessageBubbles: { title: 'Bubbles', description: 'A group’s first bubble tightens the top corner on the sender’s side (the tail); outgoing bubbles are filled with a light brand border. borderClass replaces the border color (business borders such as QC hits come from the app); the media variant is for a single image.' },
      ChatMessageCollapsible: { title: 'Long messages', description: 'ChatCollapsibleMessage: only text that lays out taller than maxHeight (240 by default, about 12 lines; 60 here) collapses and gets “Show more”, judged by rendered height without cutting the Markdown source. Open state is controlled: the app remembers it by message key (so recycled list cells keep it).' },
      ChatMessageDelivery: { title: 'Delivery states', description: 'Sending spins, sent is one check, delivered is a gray double check, read is a success-colored double check, failed is a red exclamation mark (press to resend). When it cannot be resent, the mark stays solid instead of fading.' },
    },
    keyboard: ['On “Show more”: expand / collapse a long message', 'A focusable message row takes focus with an inset ring; the app binds ⏎ in onFocus to open the message menu', 'On a failed delivery state: resend'],
    a11y: [
      'Give a focusable row an accessibilityLabel (“Message from Chen Zhiyuan”).',
      'The delivery state reads its label (“Read”); when failed it reads retryLabel, and hovering shows the reason.',
      'Pass animate only for newly arrived messages, never for history or older pages; nothing plays with Reduce Motion.',
    ],
    dos: ['Let the app compute groups (consecutive messages from one sender) and pass first', 'Pass afterSeparator to the first message after a date pill or unread divider', 'Map business state to one of the five; don’t invent “delivered”'],
    donts: ['Make business levels (QC) a bubble property', 'Play the entrance for history', 'Reveal message actions on hover only (the keyboard must reach them too)'],
  },
}
