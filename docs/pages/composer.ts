import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'composer',
  title: '消息输入区',
  summary: 'ChatComposerFrame 用于已有编辑器的会话输入区。编辑器放在 children，引用和附件放在 header，工具栏与发送放在 footer。它复用 ComposerFrame 的外框。直接使用 ComposerFrame 可以得到受控多行输入、引用标签、发送和停止按钮。',
  status: 'experimental',
  components: ['ChatComposerFrame', 'ComposerFrame'],
  usage: { fn: 'ChatComposerUsage', title: '自带编辑器 · ChatComposerFrame', description: '桌面会话可以一直保持展开。示例把编辑器焦点传给 focused，在工具栏上提供引用、发送两个操作。点引用条的关闭按钮取消引用，按 Return 或点发送提交。', touch: '这里演示如何把编辑器和发送按钮放进外框。点关闭按钮取消引用，点发送提交。' },
  examples: [
    { fn: 'ChatComposerCollapsed', title: '切换单行与展开布局', description: '输入草稿后点展开，再点收起。collapsed 由调用方控制。单行布局显示 leading、编辑器和 trailing，展开后显示 header、同一个编辑器和 footer，草稿保留。' },
    { fn: 'ComposerUsage', title: '内置输入与引用标签 · ComposerFrame', description: '传 value 和 onChange 控制输入，chips 和 onRemoveChip 控制引用。多行输入最高默认 108pt，超过后可以滚动。键盘提交走 onSubmit，发送按钮走 onSend，示例共用一个发送函数。', touch: '点引用标签的关闭按钮移除引用，点发送提交。canSend 控制发送按钮。' },
    { fn: 'ComposerStreaming', title: '停止生成', description: 'streaming 为 true 且提供 onStop 时，行尾显示停止按钮。点停止后恢复发送按钮。' },
    { fn: 'ComposerDisabled', title: '会话结束后重新发起', description: 'disabled 禁用内置输入、引用删除与发送。应用放在 footer 里的「发起会话」仍可点，操作后恢复输入。' },
  ],
  keyboard: [
    { keys: 'Return', action: '在内置输入中触发 onSubmit。自带的编辑器负责处理自己的提交键。' },
    { keys: 'Shift+Return', action: '在内置多行输入中换行。' },
    { keys: 'Tab', action: '依次访问可用的引用操作、编辑器和按钮。' },
  ],
  a11y: ['内置输入读取 accessibilityLabel，省略时读取 placeholder。内置发送、停止和引用删除按钮各有可本地化的名称。', '使用 ChatComposerFrame 时，给编辑器和工具栏按钮提供名称，按会话状态控制它们是否可用。'],
  dos: ['将草稿、发送条件和提交逻辑放在调用方。', '在 ChatComposerFrame 的 header 中使用 ChatReplyReference 显示引用。', '需要为窄窗口腾出空间时，用 onFooterWidth 决定是否显示发送提示。'],
  donts: ['对桌面会话强制设置失焦自动收起。', '仅凭 disabled 的外观阻止自带编辑器或按钮发送。'],
  related: ['chat-message', 'chat-reply', 'text-field'],
  en: {
    title: 'Message composer',
    summary: 'Use ChatComposerFrame for a conversation with its own editor. Pass the editor as children, quotes and attachments in header, and tools and Send in footer. It uses ComposerFrame for the surface and layout. Use ComposerFrame directly for a controlled multiline input with reference chips, Send and Stop.',
    examples: {
      ChatComposerUsage: { title: 'Custom editor · ChatComposerFrame', description: 'A desktop conversation can stay expanded. The example passes the editor’s focus state to focused and puts Quote and Send in the footer. Dismiss the reference to cancel the quote. Press Return or Send to submit.', touch: 'This example places an editor and a Send button inside the frame. Dismiss the reference to cancel the quote, or tap Send to submit.' },
      ChatComposerCollapsed: { title: 'Switch between one row and an expanded editor', description: 'Type a draft, expand the editor, then collapse it again. The caller controls collapsed. One row shows leading, the editor and trailing. Expanding shows header, the same editor and footer, preserving the draft.' },
      ComposerUsage: { title: 'Built-in input and reference chips · ComposerFrame', description: 'Pass value and onChange to control the input, and chips and onRemoveChip to manage references. The input grows to 108 pt by default, then scrolls. Keyboard submission calls onSubmit and the Send button calls onSend. The example uses the same handler for both.', touch: 'Tap a chip’s remove button to dismiss the reference. Tap Send to submit. canSend controls the Send button.' },
      ComposerStreaming: { title: 'Stop generation', description: 'With streaming set to true and onStop supplied, a Stop button appears at the end of the row. Stopping restores Send.' },
      ComposerDisabled: { title: 'Restart an ended conversation', description: 'The disabled state disables the built-in input, chip removal and Send. The Start conversation button supplied in footer stays available and restores editing.' },
    },
    keyboard: ['Call onSubmit in the built-in editor. Custom editors handle their own submit key.', 'Insert a line break in the built-in multiline input.', 'Move between available reference actions, the editor and its buttons.'],
    a11y: ['The built-in input reads accessibilityLabel, falling back to placeholder. Send, Stop and chip removal each have a localized accessible name.', 'With ChatComposerFrame, provide names for the custom editor and toolbar controls, and set their availability according to conversation state.'],
    dos: ['Keep drafts, submission rules and sending in the caller.', 'Use ChatReplyReference in the header to display a quoted message.', 'Use onFooterWidth to decide when to hide a keyboard hint in a narrow window.'],
    donts: ['Automatically collapse every desktop conversation on blur.', 'Rely on the disabled appearance to block a custom editor or button from sending.'],
  },
}
