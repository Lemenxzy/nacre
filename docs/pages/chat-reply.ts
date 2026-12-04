import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'chat-reply',
  title: '回复引用',
  summary: 'ChatReplyReference 在气泡中展示已发送回复的原文摘要，也可在输入区显示当前引用。应用通过 onPress 决定查看上下文还是定位原消息，通过 onDismiss 取消待发送的引用。',
  status: 'experimental',
  components: ['ChatReplyReference'],
  usage: { wide: true, layout: 'thread', fn: 'ChatReplyUsage', title: '气泡内的引用', description: '把引用放在回复正文之后，显示原作者和最多两行摘要。桌面工作台点击它会打开右栏，同时展示原消息和这条回复，用户可以再从右栏定位其中任一条。示例在会话中展示原文和回复，点引用可查看这两条消息的上下文。' },
  examples: [
    { fn: 'ChatReplyKinds', title: '媒体、文件与已撤回引用', description: '图片和视频用 leading 放缩略图或类型图标，音频用音量图标，文件显示图标与文件名。不提供 onPress 可作只读预览。原消息撤回时传 disabled，桌面可用 disabledHint 解释原因。' },
    { fn: 'ChatReplyComposer', title: '输入区的引用条', description: 'variant="composer" 展示作者和单行摘要。点击摘要会定位并短暂高亮原消息，同时保留引用。只有取消按钮才清除引用。', touch: '手机引用条分行显示作者与摘要，可点区域至少 44pt。点摘要定位原消息，点取消清除引用。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '移到可交互的引用、输入区摘要或取消按钮' },
    { keys: 'Space / Return', action: '查看引用，或执行当前聚焦的取消操作' },
  ],
  a11y: ['有 onPress 的引用才报告为按钮，可用 accessibilityLabel 说明动作。', '输入区摘要默认朗读 prefix 和 author。取消按钮使用 dismissLabel。'],
  dos: ['文本引用提供可读的纯文本摘要', '保留引用直到发送或明确取消', '在原消息不可查看时禁用引用'],
  donts: ['在引用块里嵌套可点控件', '只读内容传空的 onPress'],
  related: ['chat-message', 'composer', 'chat-timeline'],
  en: {
    title: 'Reply references',
    summary: 'ChatReplyReference shows the quoted excerpt inside a sent reply or the active quote above the composer. The app handles viewing context or locating the original through onPress and clears the pending quote through onDismiss.',
    examples: {
      ChatReplyUsage: { title: 'A reference inside a bubble', description: 'Place the original author and up to two lines of preview after the reply text. In the desktop workbench, pressing the reference opens a side panel with both the original and the reply. Either message can then be located from the panel. The example shows the original and reply in the conversation. Press the reference to read their context.' },
      ChatReplyKinds: { title: 'Media, files and recalled messages', description: 'Use leading for an image or video thumbnail or type icon, a speaker icon for audio, and an icon with the filename for a file. Omit onPress for a read-only preview. Pass disabled when the original has been recalled and use disabledHint to explain the reason on desktop.' },
      ChatReplyComposer: { title: 'The composer reference', description: 'variant="composer" shows the author and a single-line excerpt. Pressing the preview locates and briefly highlights the original while keeping the quote. The dismiss button clears it.', touch: 'On touch devices the author and excerpt have their own lines and the press target is at least 44pt tall. Tap the preview to locate the original, or dismiss to clear the quote.' },
    },
    keyboard: ['Move to an interactive reference, composer preview or dismiss button', 'View the reference or activate the focused dismiss button'],
    a11y: ['A reference with onPress is announced as a button. Supply accessibilityLabel to describe its action.', 'The composer preview defaults to prefix and author for its name. The dismiss button uses dismissLabel.'],
    dos: ['Use a readable plain-text excerpt for a text quote', 'Keep the pending quote until it is sent or dismissed', 'Disable a reference when the original cannot be viewed'],
    donts: ['Nest interactive controls inside a reference', 'Pass an empty onPress to read-only content'],
  },
}
