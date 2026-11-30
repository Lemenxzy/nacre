import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'scroll-area',
  title: '滚动区 ScrollArea',
  summary: '带库的覆盖式滚动条的滚动容器；fade 时还能往哪一侧滚，那一侧边缘淡出 24pt，滚到头或内容不溢出时不淡出。直接用 nsh 的 Scroll 时，把 scrollbarTheme() 传给它的 scrollbar 得到同一套滚动条。',
  status: 'stable',
  components: ['ScrollArea'],
  usage: { fn: 'ScrollAreaUsage', title: '用法', description: '定高列表：父容器给高，ScrollArea 用 class="flex-1" 撑满；fade 提示「下面还有」，滚到底时下边缘不再淡出。' },
  examples: [
    { fn: 'ScrollAreaPlain', title: '不渐隐', description: '不给 fade 就只有覆盖式滚动条：面板里的长文本、转写全文。' },
    { fn: 'ScrollAreaHorizontal', title: '横向', description: 'horizontal + contentClass 排内容（横向默认 flex-row）；快捷回复、附件条这类一行放不下的内容。' },
    { fn: 'ScrollAreaOnScroll', title: '监听滚动', description: 'onScroll 回传偏移与内容尺寸，scrollEventThrottle 控制频率，scrollRef 提供原生滚动句柄，可回顶或恢复位置。' },
  ],
  a11y: ['滚动区本身不是读屏控件，只包内容；里面的行、按钮照常可聚焦。', 'fade 只是视觉遮罩，不影响读屏读到被淡出的内容。'],
  dos: ['定高列表、弹层与对话框正文用 fade', '父容器给确定高度（h-* 或 flex-1）', '自己用 Scroll 时传 scrollbar={scrollbarTheme()}'],
  donts: ['整页滚动加渐隐', '在 ScrollArea 里再套同方向的 ScrollArea', '用系统默认滚动条（和库的不一致）'],
  related: ['list', 'dialog'],
  en: {
    title: 'ScrollArea',
    summary: 'A scroll container with the library’s overlay scrollbar; with fade, each edge that can still scroll fades out over 24pt, and no edge fades at the end or when content doesn’t overflow. When using nsh’s Scroll directly, pass scrollbarTheme() to its scrollbar for the same scrollbar.',
    examples: {
      ScrollAreaUsage: { title: 'Usage', description: 'A fixed-height list: the parent sets the height and ScrollArea fills it with class="flex-1"; fade hints “there’s more below”, and the bottom edge stops fading at the end.' },
      ScrollAreaPlain: { title: 'No fade', description: 'Without fade there’s only the overlay scrollbar: long text in panels, full transcripts.' },
      ScrollAreaHorizontal: { title: 'Horizontal', description: 'horizontal + contentClass lays out the content (flex-row by default when horizontal); for content that doesn’t fit on one line, like quick replies and attachment strips.' },
      ScrollAreaOnScroll: { title: 'Listening to scroll', description: 'Read the offset and content size with onScroll, set its interval with scrollEventThrottle, and use scrollRef to jump to the top or restore an offset.' },
    },
    a11y: ['The scroll area itself isn’t a screen reader control; it only wraps content, and rows and buttons inside stay focusable as usual.', 'fade is only a visual mask; screen readers still read the faded content.'],
    dos: ['Use fade for fixed-height lists and popover and dialog bodies', 'Give the parent a definite height (h-* or flex-1)', 'Pass scrollbar={scrollbarTheme()} when using Scroll yourself'],
    donts: ['Fade a whole-page scroll', 'Nest a ScrollArea in another ScrollArea scrolling the same way', 'Use the system default scrollbar (it doesn’t match the library’s)'],
  },
}
