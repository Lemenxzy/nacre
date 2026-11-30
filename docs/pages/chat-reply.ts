import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'chat-reply',
  title: '引用 ChatReplyReference',
  summary: '被引用的原消息：气泡里的引用块（点了回到原文）与输入区上方的「回复 某人：…」条（带取消）。只管外观与点击，找原消息、定位、闪烁由应用做（参照 coss ChatReplyReference）。',
  status: 'experimental',
  components: ['ChatReplyReference'],
  usage: { fn: 'ChatReplyUsage', title: '用法', description: '放在气泡里正文之后：作者、两行截断的摘要；点了由应用滚到原消息并闪烁。' },
  examples: [
    { fn: 'ChatReplyKinds', title: '图片、文件、已撤回', description: '图片与视频在 leading 放缩略图、不给摘要；文件给图标与文件名；原消息已撤回时 disabled，悬停说明原因。', touch: '图片与视频在 leading 放缩略图、不给摘要；文件给图标与文件名；原消息已撤回时置灰不可点。' },
    { fn: 'ChatReplyComposer', title: '输入区的引用条', description: 'variant="composer"：28 高的条，「回复 作者：」后跟单行摘要，点摘要回看原文，× 取消引用。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦到引用块或引用条的摘要' },
    { keys: 'Space / Return', action: '回到原消息' },
  ],
  a11y: ['引用块读作按钮；composer 变体的可点区读「回复 作者」，取消钮读 dismissLabel。', '已撤回的引用不可点，悬停提示原因。'],
  dos: ['摘要用纯文本（去掉 Markdown 标记）', '点了先定位、定位完再闪烁原消息'],
  donts: ['在引用块里放可交互的内容', '原消息不可回看时仍可点'],
  related: ['chat-message', 'chat-timeline'],
  en: {
    title: 'ChatReplyReference',
    summary: 'A quoted message: the quote block inside a bubble (press to go back to the original) and the “Reply to someone: …” bar above the composer (with cancel). It only draws and reports presses; finding, scrolling to and flashing the original are the app’s job (after coss ChatReplyReference).',
    examples: {
      ChatReplyUsage: { title: 'Usage', description: 'Goes after the text inside a bubble: the author and a two-line preview; on press the app scrolls to the original and flashes it.' },
      ChatReplyKinds: { title: 'Images, files, recalled', description: 'Images and videos put a thumbnail in leading with no preview; files give an icon and the file name; when the original was recalled it is disabled, and hovering says why.', touch: 'Images and videos put a thumbnail in leading with no excerpt; files show an icon and file name; a recalled original is dimmed and not tappable.' },
      ChatReplyComposer: { title: 'The composer bar', description: 'variant="composer": a 28pt bar with “Reply to author:” and a one-line preview; pressing the preview goes to the original, × cancels the quote.' },
    },
    keyboard: ['Focus the quote block or the bar’s preview', 'Go to the original message'],
    a11y: ['The quote block reads as a button; in the composer variant the pressable area reads “Reply to author” and the cancel button reads dismissLabel.', 'A recalled quote cannot be pressed; hovering says why.'],
    dos: ['Use plain text for the preview (strip Markdown)', 'On press, scroll first and flash the original once it settles'],
    donts: ['Put interactive content inside the quote block', 'Keep it pressable when the original cannot be viewed'],
  },
}
