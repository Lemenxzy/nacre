import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'chat-timeline',
  title: '时间线 ChatDatePill',
  summary: '消息流里的分隔与导航：日期胶囊、可换行的系统提示、未读线（打开会话时的未读分界）、回到最新胶囊（不在底部或有更新的消息时）。日期怎么划分、未读从哪条开始、点了要不要先加载最新一页，都由应用决定（参照 coss ChatDatePill / ChatUnreadDivider / ChatJumpToLatestButton）。',
  status: 'experimental',
  components: ['ChatDatePill', 'ChatSystemPill', 'ChatUnreadDivider', 'ChatJumpToLatestButton', 'ChatTimelineSkeleton'],
  usage: { fn: 'ChatTimelineUsage', title: '用法', description: 'ChatSystemPill 放可换行的系统记录，换天处用日期胶囊；未读线画在第一条未读消息之上，分界按打开会话时的快照，读完也不消失。分隔之后的第一条消息新起一组、不叠组间距（afterSeparator）。' },
  examples: [
    { fn: 'ChatTimelineLoading', title: '加载占位', description: '初次加载在底部显示三条交错气泡；向上分页时用 earlier，在列表顶部只留一行，已加载的消息仍可阅读。' },
    { fn: 'ChatTimelineNotice', title: '系统记录', description: '客服创建工单等系统记录可以换行，卡片宽度随时间线调整。' },
    { fn: 'ChatTimelineJump', title: '回到最新', description: '读者往上翻看历史时出现，叠在消息流底部居中；有新消息时带计数。出没只淡入淡出，新消息到达时不自动把读者拉回底部。' },
  ],
  keyboard: [{ keys: 'Space / Return', action: '在回到最新上：回到最新消息' }],
  a11y: ['日期与未读线是文字，读屏照读。', '回到最新读 label（「回到底部」），计数文字跟在后面。'],
  dos: ['日期文字由应用格式化（今天、昨天、11-23）', '未读分界在打开时拍快照', '读者在看历史时新消息只更新计数'],
  donts: ['每条消息都画日期', '未读读完就让分界线消失（内容会跳）', '读者在看历史时自动滚到底'],
  related: ['chat-message', 'chat-reply'],
  en: {
    title: 'ChatDatePill',
    summary: 'Separators and navigation in a conversation: the date pill, a wrapping system notice, the unread divider (the unread boundary when the chat was opened) and the jump-to-latest pill (when away from the bottom or newer messages exist). How days split, where unread starts and whether pressing loads the latest page first are the app’s call (after coss ChatDatePill / ChatUnreadDivider / ChatJumpToLatestButton).',
    examples: {
      ChatTimelineLoading: { title: 'Loading placeholders', description: 'On first load, three alternating bubbles sit at the bottom. When fetching earlier messages, use earlier to reserve one row at the top while the conversation stays visible.' },
      ChatTimelineNotice: { title: 'System notices', description: 'System events such as ticket creation wrap within the width of the timeline.' },
      ChatTimelineUsage: { title: 'Usage', description: 'ChatSystemPill wraps system notices. Place a date pill where the day changes; the unread divider sits above the first unread message, placed from a snapshot taken when the chat opened, and stays after reading. The first message after a separator starts a group without the group gap (afterSeparator).' },
      ChatTimelineJump: { title: 'Jump to latest', description: 'Shows while the reader scrolls back through history, floating at the bottom center of the conversation; with new messages it carries a count. It only fades in and out, and new arrivals never pull the reader back to the bottom.' },
    },
    keyboard: ['On jump to latest: go to the newest message'],
    a11y: ['Dates and the unread divider are text and are read as is.', 'Jump to latest reads its label (“Back to latest”), followed by the count.'],
    dos: ['Let the app format the date (Today, Yesterday, 11-23)', 'Snapshot the unread boundary when the chat opens', 'While the reader is in history, only update the count for new messages'],
    donts: ['Draw a date on every message', 'Remove the divider once read (the content jumps)', 'Scroll to the bottom while the reader is in history'],
  },
}
