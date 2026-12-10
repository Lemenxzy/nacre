import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'badge',
  title: '徽标 Badge',
  summary: '未读与待处理的计数：0 不显示，超过 99 显示 99+；dot 支持 8pt 提醒点和 6pt 录音或通话状态点。只要格式化后的文字（窗口标题、Dock 角标）用 formatBadge(count)。',
  status: 'stable',
  components: ['Badge'],
  usage: { fn: 'BadgeUsage', title: '用法' },
  examples: [
    { fn: 'BadgeCounts', title: '计数', description: '一律 brand-strong 实底、18 高；0 整个不渲染，超过 99 显示 99+。挂载时已有数不播入场，之后从 0 变成有数才淡入，归零时缩小淡出。' },
    { fn: 'BadgeRing', title: '叠在图标角上', description: 'ring 叠在图标右上角时只亮一个 8pt 主色点（带抠底描边），不写数字；条数在读屏名里（label，没给时读数字）。图标栏的导航项与通知铃铛同样。' },
    { fn: 'BadgeLabel', title: '读屏说法', description: 'label 给读屏念完整的一句（「3 条待处理留言」）；不给就只念数字。' },
    { fn: 'BadgeDot', title: '圆点', description: 'dot：8pt 实心点，只说「这里有事」不说几件。tone brand（默认）是有新内容没看（通知未读），destructive 是有问题要处理（质检提醒）。recording 和 live 是 6pt 的录音和通话状态点。显隐由调用方控制；独立传意时给 label。坐席在线与小休用 PresenceDot。' },
  ],
  a11y: [
    '默认读数字；在侧栏、标签页里用 label 写成完整说法（「12 条未读消息」）。',
    '计数为 0 时不在读屏树里。',
    '圆点单独传意时读 label（「未读」「录音中」）；旁边有同义文字时省略 label，读屏只读一次。',
  ],
  dos: ['0 不显示，超过 99 显示 99+', '未读与待处理用同一种徽标', '读屏用 label 写全', '行里只需要「有没有」时用 dot'],
  donts: ['放非数字内容（用 Tag）', '只想提示「有新结果」时放数字（用 IconButton 的 dot）', '用 dot 表示坐席在线、忙碌（用 PresenceDot）', '自己写 w-2 h-2 rounded-full 的圆点'],
  related: ['icon-button', 'tag', 'sidebar', 'presence'],
  en: {
    title: 'Badge',
    summary: 'A count of unread and pending items: 0 shows nothing, and anything over 99 shows 99+; dot supports 8pt attention indicators and 6pt recording and live-call indicators. When you only need the formatted text (window title, Dock badge), use formatBadge(count).',
    examples: {
      BadgeUsage: { title: 'Usage' },
      BadgeCounts: { title: 'Counts', description: 'Always a solid brand-strong fill, 18 high; 0 renders nothing at all, and over 99 shows 99+. A count present at mount plays no entrance; after that it fades in when going from 0 to a count, and shrinks and fades out when it returns to zero.' },
      BadgeRing: { title: 'On an icon corner', description: 'With ring it sits on the top-right corner of an icon as a single 8pt brand dot (with a cutout ring) and no number; the count goes to screen readers (label, or the number when none is given). Rail items and the notification bell look the same.' },
      BadgeLabel: { title: 'Screen reader wording', description: 'label gives screen readers a full phrase (“3 pending messages”); without it, only the number is read.' },
      BadgeDot: { title: 'Dot', description: 'dot: an 8pt solid dot that says “something is here” without saying how many. tone brand (the default) means new content not yet seen (unread notifications); destructive means a problem to handle (QC reminders). The recording and live tones are 6pt dots for recording and active calls. Supply a label for standalone dots; omit it when adjacent text already names the state. Use PresenceDot for agent availability.' },
    },
    a11y: [
      'Reads the number by default; in the sidebar and tabs, use label for the full phrase (“12 unread messages”).',
      'A count of 0 is not in the screen reader tree.',
      'A standalone dot reads its label (“Unread”, “Recording”). Leave it unnamed next to equivalent text so it is read once.',
    ],
    dos: ['Show nothing for 0, and 99+ above 99', 'Use the same badge for unread and pending', 'Spell it out for screen readers with label', 'Use dot when a row only needs “there is something”'],
    donts: ['Put non-numeric content in it (use Tag)', 'Show a number when you only mean “there’s something new” (use IconButton’s dot)', 'Use dot for agent availability (use PresenceDot)', 'Hand-write a w-2 h-2 rounded-full dot'],
  },
}
