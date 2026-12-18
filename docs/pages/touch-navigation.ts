import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'touch-navigation',
  title: '标题栏与底部导航',
  summary: '手机一级页面使用 TouchNavigationBar 显示当前标题，使用 TouchTabBar 在底部切换目的地，TouchTabBarAction 是 tab 栏右侧单独的一颗圆钮（如搜索）。底部导航为安全区留白，支持显示未读计数。',
  status: 'experimental',
  device: 'touch',
  components: ['TouchNavigationBar', 'TouchTabBar', 'TouchTabBarAction'],
  usage: { fn: 'TouchNavigationUsage', title: '切换一级页面', description: '点底部「会话」或「我的」切换页面。顶部标题和底部选中项都取自同一份状态。右侧圆钮是 tab 栏旁的单独操作。', wide: true },
  examples: [],
  a11y: ['每个目的地提供文字标签。当前项在底部导航的页签组中读作选中。', 'tab 栏旁的圆钮只有图标，要给 label，读屏读它。'],
  dos: ['在内容容器的底部使用 touchTabBarInset() 留出滚动空间。', '每个目的地提供易辨认的短名和图标。'],
  donts: ['用底部导航切换某一块内容里的局部视图。'],
  related: ['tabs'],
  en: {
    title: 'Title and tab bars',
    summary: 'Use TouchNavigationBar for the current title and TouchTabBar for top-level destinations on phones. TouchTabBarAction is a separate round button beside the tab bar, such as search. The bottom bar accounts for the safe area and supports unread counts.',
    examples: { TouchNavigationUsage: { title: 'Switch destinations', description: 'Tap Chats or Me in the bottom bar. The title and the selected tab both follow the same state. The round button on the right is a separate action beside the tab bar.' } },
    a11y: ['Give each destination a text label. The bottom tab list exposes the current destination as selected.', 'The round button beside the tab bar shows only an icon, so give it a label for screen readers.'],
    dos: ['Use touchTabBarInset() to leave room below scrollable content.', 'Give each destination a short label and a recognizable icon.'],
    donts: ['Use a bottom bar to switch between sections of one view.'],
  },
}
