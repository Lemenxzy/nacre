import catalog from '../../docs/generated/catalog.json' with { type: 'json' }

export const pageAliases = new Map(Object.entries(catalog.aliases))
export const pages = catalog.pages
export const groups = {
  '开始': 'Guides', '基础': 'Foundations', '操作': 'Actions', '输入与选择': 'Inputs & selection',
  '展示': 'Display', '布局与容器': 'Layout', '集合': 'Collections', '导航': 'Navigation',
  '菜单': 'Menus', '浮层': 'Overlays', '反馈': 'Feedback', '筛选与查询': 'Filters', '聊天': 'Messaging',
}
export const pagePath = (page) => (page.kind === 'guide' ? 'guides/' : 'components/') + page.key
export const localized = (english, path = '') => '/' + (english ? 'en/' : '') + (path ? path + '/' : '')
export const titleOf = (page, english) => english ? page.en : page.title
