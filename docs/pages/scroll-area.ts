import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'scroll-area',
  title: '滚动区 ScrollArea',
  summary: '内容溢出时可滚动。原生桌面的鼠标滚轮每一格用 100–200ms 平滑推进，触控板跟随手势。网页画廊使用浏览器的滚动行为，手机使用系统滚动。',
  status: 'stable',
  components: ['ScrollArea'],
  usage: { fn: 'ScrollAreaUsage', title: '滚动与边缘提示', description: '滚到列表中间，切换「显示边缘渐隐」直接对比。fade 只改变内容边缘的 24pt 遮罩。只能向下滚时只淡出底部，内容全部可见时两端都清晰。覆盖式滚动条在滚动时用 120ms 出现，停下 1200ms 后用 300ms 隐去。' },
  examples: [
    { fn: 'ScrollAreaPlain', title: '连续阅读', description: '转写全文和整页阅读通常省略 fade，让文字到视口边缘都清晰。桌面滚轮和滚动条的行为与前例相同。' },
    { fn: 'ScrollAreaHorizontal', title: '横向', description: 'horizontal + contentClass 排内容（横向默认 flex-row）；快捷回复、附件条这类一行放不下的内容。' },
    { fn: 'ScrollAreaOnScroll', title: '监听滚动与回顶', description: '向下滚动可查看当前偏移。点「回到顶部」通过 scrollRef 请求动画定位，启用减弱动效时立即到达。恢复上次阅读位置可显式传 animated: false。' },
  ],
  a11y: ['纯文本滚动区设置 focusable 并用 accessibilityLabel 命名，Tab 可进入阅读区。已有按钮或输入框的列表通常沿用子控件的焦点。', 'fade 只改变绘制，读屏仍可读取完整内容。系统启用减弱动效时，原生桌面采用系统滚轮步进并跳过滚动条显隐过渡。'],
  dos: ['在限高列表或弹层正文上用 fade 提示还有内容', '给视口一个确定或受限的高度', '随输入类型保留原生滚动。虚拟列表可在 List 上传 smoothWheel 和 scrollbar={scrollbarTheme()}'],
  donts: ['整页滚动加渐隐', '在 ScrollArea 里再套同方向的 ScrollArea'],
  related: ['list', 'dialog'],
  en: {
    title: 'ScrollArea',
    summary: 'Content scrolls when it overflows. Each mouse-wheel notch glides over 100–200 ms on native desktops. Trackpads follow the gesture. The web gallery uses browser scrolling, and phones use system scrolling.',
    examples: {
      ScrollAreaUsage: { title: 'Scrolling and edge hints', description: 'Scroll halfway and toggle “Fade scrollable edges” to compare the same content. The fade prop masks 24 pt at each edge with more content beyond it. At the top only the bottom fades. Both edges are clear when the content fits. The overlay scrollbar appears in 120 ms and fades out over 300 ms after 1200 ms of inactivity.' },
      ScrollAreaPlain: { title: 'Continuous reading', description: 'Omit fade on full transcripts and scrolling pages to keep text clear right up to the viewport edges. The desktop wheel and overlay scrollbar work as in the first example.' },
      ScrollAreaHorizontal: { title: 'Horizontal', description: 'horizontal + contentClass lays out the content (flex-row by default when horizontal); for content that doesn’t fit on one line, like quick replies and attachment strips.' },
      ScrollAreaOnScroll: { title: 'Scroll events and returning to the top', description: 'Scroll down to read the current offset. Back to top requests an animated scroll through scrollRef and jumps immediately when Reduce Motion is on. Pass animated: false to restore a saved reading position immediately.' },
    },
    a11y: ['Give a text-only scroll area focusable and an accessibilityLabel so Tab can reach the reading area. Lists with buttons or inputs usually use the focusable controls already inside.', 'Screen readers can read the complete content through an edge fade. With Reduce Motion on, native desktops use system wheel steps and skip the scrollbar’s fade transitions.'],
    dos: ['Use fade for scrollable lists and popover bodies with a limited height', 'Give the viewport a definite or maximum height', 'Keep scrolling native for each input device. Pass smoothWheel and scrollbar={scrollbarTheme()} to a virtual List.'],
    donts: ['Fade a whole-page scroll', 'Nest a ScrollArea in another ScrollArea scrolling the same way'],
  },
}
