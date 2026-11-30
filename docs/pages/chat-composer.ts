import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'chat-composer',
  title: '输入区 ChatComposerFrame',
  summary: '会话输入区的外壳：圆角卡片、焦点描边，收起（一行）与展开（引用 / 附件、编辑器、工具栏）两种排布。不拥有草稿、发送、上传、快捷回复，这些由应用放进各个位置（参照 coss Composer 的框体）。',
  status: 'experimental',
  components: ['ChatComposerFrame'],
  usage: { fn: 'ChatComposerUsage', title: '用法', description: '展开态：header 放引用条与待发附件，children 是编辑器，footer 是工具栏、发送提示与发送。编辑器聚焦时传 focused，描边换 ring 60% + 15% 光晕（常驻输入区比普通输入框轻一档）。' },
  examples: [
    { fn: 'ChatComposerCollapsed', title: '收起态', description: 'collapsed：一行，leading（选图 +）、编辑器、trailing（快捷键提示、发送）横排；header 与 footer 不显示。什么时候收起（失焦且为空 300ms 后）由应用决定。', touch: 'collapsed：一行，左侧选图（+）、编辑器、右侧发送横排；header 与 footer 不显示。' },
  ],
  keyboard: [{ keys: 'Tab', action: '在编辑器与框里的按钮之间移动；回车发送等快捷键由应用的编辑器处理' }],
  a11y: ['外壳本身不进读屏树；编辑器、发送钮各自有读屏名。', 'disabled 只表现禁用外观，应用要同时禁用编辑器与发送。'],
  dos: ['点框里的空白处把焦点交给编辑器（onPress）', '引用条用 ChatReplyReference variant="composer"', '窄时用 onFooterWidth 藏掉发送提示'],
  donts: ['把草稿、发送逻辑放进外壳', '只靠 disabled 外观拦住发送'],
  related: ['composer', 'chat-message', 'chat-reply'],
  en: {
    title: 'ChatComposerFrame',
    summary: 'The shell of a conversation’s composer: a rounded card with a focus border, in two layouts, collapsed (one row) and expanded (quote / attachments, editor, toolbar). It owns no draft, sending, uploads or quick replies; the app puts those in its slots (after the frame of coss Composer).',
    examples: {
      ChatComposerUsage: { title: 'Usage', description: 'Expanded: header holds the quote bar and pending attachments, children is the editor, footer holds the toolbar, send hint and send button. Pass focused while the editor has focus: the border turns ring at 60% with a 15% halo (lighter than an ordinary field, since the composer is always there).' },
      ChatComposerCollapsed: { title: 'Collapsed', description: 'collapsed: one row with leading (the image +), the editor and trailing (shortcut hint, send); header and footer are hidden. When to collapse (300ms after it blurs while empty) is the app’s call.', touch: 'collapsed: one row with the attach (+) button, the editor and send; header and footer are hidden.' },
    },
    keyboard: ['Move between the editor and the buttons in the frame; Return to send and other shortcuts belong to the app’s editor'],
    a11y: ['The shell itself is not in the accessibility tree; the editor and the send button carry their own names.', 'disabled only looks disabled: the app must disable the editor and sending too.'],
    dos: ['Hand focus to the editor when the empty part of the frame is pressed (onPress)', 'Use ChatReplyReference variant="composer" for the quote bar', 'Hide the send hint when narrow with onFooterWidth'],
    donts: ['Put the draft or sending logic in the shell', 'Rely on the disabled look alone to block sending'],
  },
}
