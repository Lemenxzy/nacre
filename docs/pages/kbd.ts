import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'kbd',
  title: '键帽 Kbd',
  summary: '在提示、帮助与空态里显示快捷键：高 20、最小宽 20 的灰底键帽。图标钮与菜单项的快捷键用它们自己的 shortcut，不要手拼。',
  status: 'stable',
  components: ['Kbd'],
  usage: { fn: 'KbdUsage', title: '用法' },
  examples: [
    { fn: 'KbdKeys', title: '组合键', description: '一个组合写在一枚键帽里，修饰键按 macOS 顺序 ⌃⌥⇧⌘ 排在前面；单键写名字（Esc、Return）。' },
    { fn: 'KbdInline', title: '放在文字里', description: '帮助与空态里的说明句，键帽和文字同一行、居中对齐。' },
    { fn: 'KbdBare', title: '无底色', description: '放在已有半透明填充的控件里（搜索入口）时用 bare，免得不透明的灰底成为最亮的一块。' },
  ],
  a11y: ['键帽是普通文字，读屏按字符念；说明句要把动作写成文字（「按 ⌘K 搜索会话」）。'],
  dos: ['用 macOS 符号（⌘ ⇧ ⌥ ⌃）', '一个组合一枚键帽', '图标钮、菜单项用各自的 shortcut 属性'],
  donts: ['把快捷键拼进按钮文字', '把每个修饰键拆成单独的键帽'],
  related: ['icon-button', 'dropdown-menu', 'tooltip'],
  en: {
    title: 'Kbd',
    summary: 'Shows a shortcut in tooltips, help and empty states: a gray keycap 20 tall and at least 20 wide. Icon buttons and menu items use their own shortcut; don’t assemble one by hand.',
    examples: {
      KbdUsage: { title: 'Usage' },
      KbdKeys: { title: 'Key combinations', description: 'One combination goes in one keycap, with modifiers first in macOS order ⌃⌥⇧⌘; a single key is written by name (Esc, Return).' },
      KbdInline: { title: 'In text', description: 'In help and empty-state sentences, the keycap sits on the same line as the text, vertically centered.' },
      KbdBare: { title: 'No fill', description: 'Use bare inside a control that already has a translucent fill (a search entry), so the opaque gray fill isn’t the brightest spot.' },
    },
    a11y: ['A keycap is plain text that screen readers read character by character; the sentence should spell out the action (“Press ⌘K to search chats”).'],
    dos: ['Use macOS symbols (⌘ ⇧ ⌥ ⌃)', 'One keycap per combination', 'Use the shortcut prop on icon buttons and menu items'],
    donts: ['Put a shortcut in a button’s text', 'Split each modifier into its own keycap'],
  },
}
