import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'touch-sheet',
  device: 'touch',
  title: '底部面板 TouchSheet',
  summary: '在手机底部展开一块临时操作区域。标题和搜索框固定在顶部，结果列表可滚动，选项行和底部安全区共用面板材质，行间用内缩细线分隔。',
  status: 'experimental',
  components: ['TouchSheet', 'TouchSheetFrame', 'TouchSearchField', 'TouchTrigger'],
  usage: { fn: 'TouchSheetSearch', wide: true, title: '搜索并选择', description: '点按语言字段，输入关键词筛选语言。点选结果后收起面板并更新字段。' },
  examples: [],
  a11y: ['TouchTrigger 的 label 提供字段名和当前值，expanded 跟随面板开合。', 'TouchSheet 的 title 是面板的读屏名称。'],
  dos: ['把搜索框传给 top，让列表滚动时仍能输入', '在 onClose 中更新打开状态', '需要停靠档位、自定义顶栏或多步确认时用 TouchSheetFrame，并按档位安排滚动视口'],
  donts: ['用底部面板代替桌面的确认对话框', '为普通选值重写 SelectMenu 或 ComboboxPopover 已有的交互'],
  related: ['dialog', 'select', 'combobox'],
  en: {
    title: 'Bottom sheet · TouchSheet',
    summary: 'Present a temporary task from the bottom of a phone screen. The title and search field stay above the scrolling results. Options and the bottom safe area share the sheet material, with inset separators between rows.',
    examples: { TouchSheetSearch: { title: 'Search and select', description: 'Tap the language field and type to filter the list. Choosing a result dismisses the sheet and updates the field.' } },
    a11y: ['Give TouchTrigger a label with the field name and current value, and keep expanded in sync with the sheet.', 'TouchSheet uses its title as the accessible name.'],
    dos: ['Pass the search field to top so it stays visible while the list scrolls', 'Update the open state in onClose', 'Use TouchSheetFrame for detents, a custom header, or multi-step confirmation, and size the scrolling viewport for the active detent'],
    donts: ['Use a bottom sheet for desktop confirmation dialogs', 'Reimplement a standard picker already provided by SelectMenu or ComboboxPopover'],
  },
}
