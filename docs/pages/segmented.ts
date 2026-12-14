import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'segmented',
  title: '分段 Segmented',
  summary: '在 2–5 个互斥值里选一个，全部选项一眼可见；受控 value + onChange，选中块滑到选中项（240ms ease-in-out）。',
  status: 'stable',
  components: ['Segmented'],
  usage: { fn: 'SegmentedUsage', title: '用法' },
  examples: [
    { fn: 'SegmentedCounts', title: '带计数', description: 'count 跟在名称后，等宽数字；读屏名合成「待处理 3」。' },
    { fn: 'SegmentedSizes', title: '尺寸', description: 'xs 24（区块标题行里）/ sm 28（默认）/ md 32；没有 lg。同一行的控件用同一档。', touch: '手机档 xs 28 / sm 32（默认，iOS 分段）/ md 40，铺满整行时各项等宽；每个选项的点击区上下补到 44。' },
    { fn: 'SegmentedFill', title: '铺满', description: 'fill 让分段铺满所在的宽（列表栏顶的筛选，和上面的搜索框同宽）：各段按内容宽再平分多出来的宽；空间紧时先把左右内边收到 8，不先截断文字。窄栏里不放计数。' },
    { fn: 'SegmentedDisabled', title: '禁用', description: '整组不可点、降到 40% 不透明度。' },
    { fn: 'TrafficReport', title: '会话统计', description: '切换时间段或渠道，查看会话总量和高峰时段。指向柱形可查看该时段的会话量。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '整组只停一次：进组落在选中的那一段，再按离开这一组' },
    { keys: '← →', action: '左右键直接选中相邻段，到头回绕；页签模式另有 Home / End 到首尾。横排页签把上下键留给页面' },
    { keys: 'Space / Return', action: '选中聚焦的段' },
  ],
  a11y: [
    '默认是单选组（radio group，nsh/base RadioGroup）：选中态读作 checked；切内容面板（预览 / 代码、页面分区）时给 tabs，是一组页签（nsh/base Tabs），选中态读作 selected。accessibilityLabel 写这组选的是什么（「时间段」）。',
    '选中段用比轨道亮的底和一层近影。键盘导航另加 1pt 内环，两态字重与宽度相同。',
  ],
  dos: ['项数少且都要一眼看到', '可带计数（「待处理 3」）', '选项文字短（2–4 个字）'],
  donts: ['超过 5 项（用选择框）', '当导航用', '用字重表示选中'],
  related: ['select', 'radio'],
  en: {
    title: 'Segmented',
    summary: 'Picks one of 2–5 mutually exclusive values, all visible at a glance; controlled value + onChange, the selection slides to the chosen segment (240ms ease-in-out).',
    examples: {
      SegmentedUsage: { title: 'Usage' },
      SegmentedCounts: { title: 'With counts', description: 'count follows the name in tabular digits; the screen reader name combines them (“Pending 3”).' },
      SegmentedSizes: { title: 'Sizes', description: 'xs 24 (in section title rows) / sm 28 (default) / md 32; there’s no lg. Controls in one row share one size.', touch: 'On phones: xs 28 / sm 32 (default, the iOS segmented control) / md 40, with equal-width options when it fills the row; each option’s tap area is padded to 44.' },
      SegmentedFill: { title: 'Fill', description: 'fill stretches the control across its container (the filter under a list column’s search field, the same width): segments take their content width and share the rest; when space is tight the side padding drops to 8 before any label truncates. Leave counts out in narrow columns.' },
      SegmentedDisabled: { title: 'Disabled', description: 'The whole group can’t be pressed and drops to 40% opacity.' },
      TrafficReport: { title: 'Conversation volume', description: 'Filter by date range and channel to see total and peak volume. Point to a column to inspect that interval.' },
    },
    keyboard: ['The group is one Tab stop: entering lands on the selected segment, pressing again leaves the group', 'Left and Right select adjacent segments, wrapping at the ends; in tabs mode Home and End go to the first and last. Horizontal tabs leave Up and Down to the page.', 'Select the focused segment'],
    a11y: [
      'By default it is a radio group (nsh/base RadioGroup), with the selected state read as checked; when it switches content panels (preview / code, page sections) pass tabs and it becomes a set of tabs (nsh/base Tabs), read as selected. accessibilityLabel says what the group picks (“Time range”).',
      'A lighter fill and a single contact shadow mark the selected segment. Keyboard focus adds a 1pt inset outline. Segment width and font weight stay fixed.',
    ],
    dos: ['A few options that should all be visible at a glance', 'Add counts if needed (“Pending 3”)', 'Keep option text short (2–4 characters)'],
    donts: ['Use more than 5 options (use a select)', 'Use it as navigation', 'Show selection with font weight'],
  },
}
