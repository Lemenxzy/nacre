import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'composer',
  title: '输入外框 ComposerFrame',
  summary: '通用的输入外框：圆角卡片、焦点描边、可删的引用 chip、随内容长高的多行输入、行内发送 / 停止钮与禁用态。用于 Copilot 提问、备注这类「打一段字发出去」的地方；会话输入区在它上面加了收起 / 展开（ChatComposerFrame）。不拥有草稿与发送逻辑。',
  status: 'experimental',
  components: ['ComposerFrame'],
  usage: { fn: 'ComposerUsage', title: '用法', description: '受控的 value / onChange；Return 走 onSubmit，Shift+Return 换行。输入从一行长到 maxHeight（默认 108）后内部滚动。给 onSend 才有行内发送钮，canSend 为 false 时禁用；chips 排在输入上方，每枚可删。', touch: '受控的 value / onChange；点发送走 onSubmit，键盘的换行键换行。' },
  examples: [
    { fn: 'ComposerStreaming', title: '停止', description: '生成中（streaming）且给了 onStop 时，行尾的发送钮换成停止钮；停下后换回发送。' },
    { fn: 'ComposerDisabled', title: '禁用', description: 'disabled 只作用于输入区：底换 secondary、去掉描边，内置输入不可编辑、chip 不能删、内置发送不可点；放在 trailing / footer 里的应用按钮照常可点（会话结束时的「发起会话」）。' },
  ],
  keyboard: [
    { keys: 'Return', action: '在输入框里：提交（onSubmit）' },
    { keys: 'Shift+Return', action: '在输入框里：换行' },
    { keys: 'Tab', action: '在 chip 的删除钮、输入框与发送钮之间移动' },
  ],
  a11y: ['输入框读 accessibilityLabel（默认同 placeholder）。', '发送、停止、chip 删除钮各有读屏名，默认取库内文案（发送、停止、移除）。', '禁用时内置输入与发送报为不可用；外框本身不进读屏树。'],
  dos: ['能不能发由应用判断，传 canSend', 'chip 文字截断时悬停看全文（库已做）', '禁用后在 trailing / footer 里给出下一步（发起会话）'],
  donts: ['只靠 disabled 外观拦住发送（应用的发送逻辑也要拦）', '把草稿、队列逻辑放进外框', '会话输入区直接用它（用 ChatComposerFrame，带收起 / 展开）'],
  related: ['chat-composer', 'text-field'],
  en: {
    title: 'ComposerFrame',
    summary: 'A general composer frame: a rounded card with a focus border, removable quote chips, a multiline input that grows with its content, an inline send / stop button and a disabled state. For places where you type a passage and send it, such as Copilot questions and notes; the conversation composer adds collapsed / expanded layouts on top of it (ChatComposerFrame). It owns no draft or sending logic.',
    examples: {
      ComposerUsage: { title: 'Usage', description: 'Controlled value / onChange; Return goes to onSubmit, Shift+Return inserts a line. The input grows from one line up to maxHeight (108 by default), then scrolls. The inline send button appears only with onSend and is disabled when canSend is false; chips sit above the input and each can be removed.', touch: 'Controlled value / onChange; tapping send calls onSubmit and the keyboard’s return key inserts a line break.' },
      ComposerStreaming: { title: 'Stop', description: 'While generating (streaming) with onStop given, the send button at the end of the row becomes a stop button; it turns back into send once stopped.' },
      ComposerDisabled: { title: 'Disabled', description: 'disabled only applies to the input area: the fill turns secondary and the border goes away, the built-in input is read-only, chips cannot be removed and the built-in send is disabled; app buttons placed in trailing / footer stay pressable (“Start conversation” after a chat ends).' },
    },
    keyboard: ['In the input: submit (onSubmit)', 'In the input: new line', 'Move between chip remove buttons, the input and the send button'],
    a11y: ['The input reads accessibilityLabel (the placeholder by default).', 'Send, stop and chip remove buttons each have a name, defaulting to the library’s text (Send, Stop, Remove).', 'When disabled, the built-in input and send are reported unavailable; the frame itself is not in the accessibility tree.'],
    dos: ['Let the app decide whether sending is allowed and pass canSend', 'Truncated chip text shows in full on hover (built in)', 'When disabled, offer the next step in trailing / footer (start a conversation)'],
    donts: ['Rely on the disabled look alone to block sending (the app’s send logic must check too)', 'Put draft or queue logic in the frame', 'Use it directly for the conversation composer (use ChatComposerFrame, which collapses / expands)'],
  },
}
