/** 迁入组件家族页的旧文档地址。站点、画廊与 MCP 都指向同一份文档。 */
export const pageAliases = new Map<string, string>([
  ['chat-composer', 'composer'],
  ['rail-tabs', 'tabs'],
  ['grow-menu-trigger', 'grow-menu'],
  ['menu-content', 'dropdown-menu'],
  ['call-status-card', 'call-panel-header'],
])

export const canonicalPageKey = (key: string): string => pageAliases.get(key) ?? key
