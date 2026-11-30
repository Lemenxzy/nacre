import { tx } from '../../docs/i18n'
import type { IconName } from 'nacre'

type Category = {
  key: string
  title: () => string
  icon: IconName
  groups: string[]
  /** 比桌面分组更具体的入口，优先按组件用途归类。 */
  include: string[]
  samples: string[]
}

export const categories: Category[] = [
  { key: 'input', title: () => tx('输入与选择', 'Input & selection', '入力と選択', '輸入與選擇'), icon: 'pencil',
    groups: ['输入与选择', '筛选与查询'], include: ['touch-picker', 'touch-cascader'], samples: ['text-field', 'touch-picker', 'switch'] },
  { key: 'actions', title: () => tx('按钮与操作', 'Buttons & actions', 'ボタンと操作', '按鈕與操作'), icon: 'zap',
    groups: ['操作'], include: ['touch-action', 'inline-action', 'media-button'], samples: ['button', 'touch-action', 'toolbar-button'] },
  { key: 'navigation', title: () => tx('导航与布局', 'Navigation & layout', 'ナビゲーションとレイアウト', '導覽與版面'), icon: 'columns',
    groups: ['导航', '布局与容器'], include: ['touch-navigation'], samples: ['touch-navigation', 'card', 'scroll-area'] },
  { key: 'overlays', title: () => tx('菜单与弹层', 'Menus & overlays', 'メニューとダイアログ', '選單與彈層'), icon: 'more',
    groups: ['菜单与浮层'], include: [], samples: ['dropdown-menu', 'dialog', 'popover'] },
  { key: 'data', title: () => tx('列表与数据', 'Lists & data', 'リストとデータ', '列表與資料'), icon: 'clipboard-list',
    groups: ['集合'], include: ['stat-card', 'description-list', 'timeline'], samples: ['list', 'description-list', 'stat-card'] },
  { key: 'visual', title: () => tx('视觉元素', 'Visual elements', 'ビジュアル要素', '視覺元素'), icon: 'image',
    groups: ['基础', '展示'], include: [], samples: ['icon', 'avatar', 'tag'] },
  { key: 'feedback', title: () => tx('状态与反馈', 'Status & feedback', '状態とフィードバック', '狀態與回饋'), icon: 'bell',
    groups: ['反馈'], include: ['presence'], samples: ['presence', 'alert', 'progress'] },
  { key: 'chat', title: () => tx('会话消息', 'Messaging', 'チャット', '對話訊息'), icon: 'chat',
    groups: ['聊天'], include: [], samples: ['chat-message', 'chat-reply', 'chat-composer'] },
]

/**
 * 只在桌面出现的组件，手机目录不列：侧栏与侧栏状态入口、窄栏页签（手机用底部导航，见「标题栏与底部导航」）、
 * 快捷键提示（手机没有键盘快捷键）、悬停提示（没有悬停，长说明改用 HelpTip 的点按气泡）、工具栏的生长菜单与它的触发行、右侧抽屉（手机用推入页或底部面板）、数据表格（记录页只在桌面，CLAUDE.md）、命令面板（⌘K，手机没有键盘入口）。
 * 手机业务视图也不用它们（app 的 mobile 目录只用 Button、Tag、Skeleton、IconButton、ListRow、EmptyState、Switch、ComboboxPopover、TextField、Avatar、Dialog、Popover）
 */
export const DESKTOP_ONLY: readonly string[] = ['sidebar', 'sidebar-status-entry', 'rail-tabs', 'kbd', 'tooltip', 'grow-menu', 'grow-menu-trigger', 'drawer', 'table', 'command-palette']

export function categoryFor(entry: { key: string; group: string }): Category {
  const category = categories.find((item) => item.include.includes(entry.key))
    ?? categories.find((item) => item.groups.includes(entry.group))
  if (!category) throw new Error(`Missing mobile catalog category for ${entry.key}`)
  return category
}
