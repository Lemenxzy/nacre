import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'chat-system-line',
  title: '居中系统行',
  summary: 'ChatSystemLine 在消息流里居中放一行不属于对话任何一方的内容，例如系统发的文字消息和撤回提示。它不画气泡，但仍是消息流里的一项：可被定位闪烁、搜索命中时整行铺底，右键或长按打开应用给的菜单。',
  status: 'experimental',
  components: ['ChatSystemLine'],
  usage: { wide: true, layout: 'thread', fn: 'ChatSystemLineUsage', title: '系统消息与撤回提示', description: '行里的时间、文字和「重新编辑」这类行内操作由应用排，组件负责居中、最宽约七成和左右版面内边距。连续的同类事件从第二条起传 continued，缩短间距并保留独立的定位和操作。定位到这条消息时传 highlighted="flash"，在文字外画一圈品牌描边；搜索命中传 "current" 或 "hit"，整行铺底，与气泡消息行相同。在系统消息上右键可复制。', touch: '手机长按系统消息打开操作表，菜单项由应用给。' },
  examples: [],
  keyboard: [],
  a11y: ['默认朗读行里的文字；行内容需要另一种读法时传 accessibilityLabel。', '行内操作（如「重新编辑」）用 Button，单独可聚焦。'],
  dos: ['系统身份发的文字消息和撤回提示用它，与转接、会话开始这类系统节点区分开', '定位、搜索命中时传 highlighted，和气泡消息一致'],
  donts: ['给对话双方的消息用它', '在行里自己叠选中或悬停底色'],
  related: ['chat-message', 'chat-timeline'],
  en: {
    title: 'Centered system line',
    summary: 'ChatSystemLine centers a line that belongs to neither side of the conversation, such as a text message sent by the system or a recall notice. It draws no bubble but stays an item in the thread: it can be located and flashed, gets the same tint as a message when search matches it, and opens the app’s menu on right-click or long press.',
    examples: {
      ChatSystemLineUsage: { title: 'System messages and recall notices', description: 'Pass continued on subsequent events of the same kind to bring them closer while preserving each action. The app lays out the time, text and inline actions such as Edit again. The component centers the line, limits it to about 70% of the thread and applies the page inset. Pass highlighted="flash" when locating the message to draw a brand outline around the text, and "current" or "hit" for a search match, which tints the whole row as message rows do. Right-click the system message to copy it.', touch: 'On touch devices, long-press the system message to open the action sheet. The app supplies the menu items.' },
    },
    keyboard: [],
    a11y: ['Reads the text in the line by default. Pass accessibilityLabel when the line needs a different reading.', 'Inline actions such as Edit again use Button and take focus on their own.'],
    dos: ['Use it for text messages sent by the system and for recall notices, apart from system events such as transfers or session starts', 'Pass highlighted when locating or matching a search, as for message rows'],
    donts: ['Use it for messages from either side of the conversation', 'Add your own selected or hover tint inside the line'],
  },
}
