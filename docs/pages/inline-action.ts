import type { ComponentDoc } from '../types'
export const doc: ComponentDoc = {
  kind: 'component', key: 'inline-action', title: '行内动作 InlineAction', summary: '行内操作用 InlineAction；正文里指向地址的文字用 InlineLink。', status: 'experimental', components: ['InlineAction', 'InlineLink'],
  usage: { fn: 'InlineActionUsage', title: '用法', description: '包任意行内内容，文字排版由调用处决定。' },
  examples: [{ fn: 'InlineLinkUsage', title: '段落里的链接', description: '参照 Radix Themes Link 的行内排版和下划线：https://www.radix-ui.com/themes/docs/components/link 。显示文案可短于完整地址。原生版用 NSH Text 文字跨度跟随段落折行，由 onOpen 打开目的地；嵌在正文中时没有独立 Tab 停靠点。' }],
  keyboard: [{ keys: 'Tab', action: '聚焦入口' }, { keys: 'Space / Return', action: '触发动作' }],
  a11y: ['InlineAction 的 label 是按钮名；InlineLink 报 link 角色，独立使用时读完整地址，macOS 段内链接读可见文字。'],
  dos: ['保留业务读屏名', '按下只换底色，不缩放'], donts: ['嵌套可点控件'],
  en: { title: 'InlineAction', summary: 'Use InlineAction for commands and InlineLink for destinations in prose.', examples: { InlineActionUsage: { title: 'Usage', description: 'Wrap inline content while preserving caller typography.' }, InlineLinkUsage: { title: 'Link in a paragraph', description: 'Like Radix Themes Link (https://www.radix-ui.com/themes/docs/components/link), the label wraps inline and is underlined. The label may be shorter than the destination. An NSH text span calls onOpen and is not a separate Tab stop inside a paragraph.' } }, keyboard: ['Focus the entry', 'Activate'], a11y: ['InlineAction uses label as its button name. InlineLink has a link role: a standalone link is named by its full href, a macOS link inside a paragraph by its visible text.'], dos: ['Keep the accessible name', 'Change color on press without scaling'], donts: ['Nest interactive controls'] },
}
