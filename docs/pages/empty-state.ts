import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'empty-state',
  title: '空态 EmptyState',
  summary: '整块内容为空时，EmptyState 用标题、说明和可选动作给出下一步。仅一部分加载失败时，用 RetryRow 在列表或详情里原位重试。',
  touchSummary: '说明为什么空、接下来能做什么：一个次要色图标 + 标题 + 一句引导 + 可选动作，不套图标块。md 撑满整块、略高于正中；sm 用在分区、面板、列表里。',
  status: 'stable',
  components: ['EmptyState', 'RetryRow'],
  usage: { fn: 'EmptyStateUsage', title: '用法', description: '整页空态（md，默认）：撑满父容器，父容器要有高度；动作放 action。' },
  examples: [
    { fn: 'EmptyStateSmall', title: '小号', description: 'size="sm"：右栏分区、浮层里，不撑满、图标块小一档；一般不放动作。inline 用一行文字标记分区内的空列表。', touch: 'size="sm"：放在分区、面板、列表里，不撑满，图标 28；一般不放动作。inline 用一行文字标记分区内的空列表。' },
    { fn: 'EmptyStateFiltered', title: '筛选无结果', description: '空是因为筛选：标题说「没有符合条件的…」，动作给「清空筛选」。' },
    { fn: 'EmptyStateError', title: '加载失败', description: '空是因为出错：说清原因，动作给「重试」，不要写成「暂无数据」。' },
    { fn: 'RetryRowExample', title: '分区加载失败', description: 'RetryRow 只占一行，旁边已加载的数据仍然可读。按钮触发 onRetry，busy 期间保持原位并阻止重复提交。' },
    { fn: 'EmptyStateIllustration', title: '插画', description: 'illustration 代替图标徽记放在标题上方（会话区没选会话时的欢迎示意图）。插画是装饰，在应用里画，只用语义 token；库只管位置和间距（md 下方 24、sm 下方 16）。给了插画就不画 icon。' },
  ],
  a11y: ['标题与说明是普通文字，读屏按顺序读；动作是普通按钮，Tab 可达。', '图标只是装饰，含义要写在标题里。'],
  dos: ['整块区域的欢迎页用 illustration 放应用自己的插画', '有筛选时给「清空筛选」', '标题说清楚是什么空了（「暂无会话」）', '说明写下一步或什么时候会有内容'],
  donts: ['插画里放文字（读屏读不到，换语言也不变）', '只写「暂无数据」', '出错和真的没有数据用同一个空态', '在空态里放多个主按钮'],
  related: ['skeleton', 'table', 'list'],
  en: {
    title: 'EmptyState',
    summary: 'EmptyState gives an empty area a title, a short explanation and an optional action. Use RetryRow when part of a list or detail panel fails to load.',
    touchSummary: 'Explains why it’s empty and what to do next: one secondary-colored icon, a title, a line of guidance and an optional action, with no icon tile. md fills the area, sitting slightly above center; sm goes in sections, sheets and lists.',
    examples: {
      EmptyStateUsage: { title: 'Usage', description: 'Full-page empty state (md, the default): fills its parent, which needs a height; put the action in action.' },
      EmptyStateSmall: { title: 'Small', description: 'Use inline for a single line within a list section. size="sm": in right-panel sections and popovers; it does not fill the area and the icon tile is one step smaller. Usually no action.', touch: 'size="sm": for sections, sheets and lists; it does not fill the area and its icon is 28; usually no action. inline marks an empty list inside a section with one line of text.' },
      EmptyStateFiltered: { title: 'No filter results', description: 'Empty because of filters: the title says “No … match the filters”, and the action is “Clear filters”.' },
      EmptyStateError: { title: 'Failed to load', description: 'Empty because of an error: say what went wrong and offer “Retry”; don’t write “No data”.' },
      RetryRowExample: { title: 'Retry a section', description: 'Use RetryRow when part of a list or panel fails to load. Retry calls onRetry. Set busy while the request runs to keep the row in place and prevent repeat presses.' },
      EmptyStateIllustration: { title: 'Illustration', description: 'illustration replaces the icon tile above the title (the welcome sketch shown when no chat is selected). The illustration is decorative, drawn in the app with semantic tokens only; the library handles only its position and spacing (24 below at md, 16 at sm). With an illustration, icon is not drawn.' },
    },
    a11y: ['The title and description are plain text, read in order; the action is a regular button, reachable with Tab.', 'The icon is decorative; put its meaning in the title.'],
    dos: ['Use illustration for the app’s own artwork on a full-area welcome screen', 'Offer “Clear filters” when filters are applied', 'Say what is empty in the title (“No chats”)', 'Use the description for the next step or when content will appear'],
    donts: ['Put text inside the illustration (screen readers can’t read it and it doesn’t change with the language)', 'Write only “No data”', 'Use the same empty state for errors and for truly having no data', 'Put more than one primary button in an empty state'],
  },
}
