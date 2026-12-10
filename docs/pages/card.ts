import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'card',
  title: '卡片 Card',
  summary: '把一块内容装进圆角框的唯一写法：tile 浮在 plane 灰底上，outline 放在白底上，muted 是浅灰嵌入块；区块标题 SectionHeader 卡片内外通用。',
  status: 'stable',
  components: ['Card', 'SectionHeader'],
  usage: { fn: 'CardUsage', title: '用法', description: '默认 outline、md：白底上的一块分组，SectionHeader 给标题与右侧操作。', wide: true },
  examples: [
    { fn: 'CardSurfaces', title: '紧凑状态卡', description: 'xs 默认用 8 × 4 内边距和小圆角。outline 可按语气染底、在 secondary 上突出描边，或用 inverse 配主色前景。', touch: '手机上 xs 留 8 × 4 内边距，outline 卡的圆角 24 与分组卡一致（iOS 26）。' },
    { fn: 'CardTile', title: 'tile 卡', description: '看板、设置页的小卡：放在 bg-plane 上，无描边、带投影；它只在灰底上成立。', wide: true, touch: '手机页面本身就是 plane 灰底，tile 直接放在页面上，左右与其他内容同样留 16。' },
    { fn: 'CardSizes', title: '尺寸与 muted', description: 'md 内边 21，sm 内边 13（右栏、窄栏）；muted 是浅灰底的说明块，无描边无投影。', wide: true, touch: '手机上 md 内边 16、sm 内边 12；muted 是浅灰底的说明块，无描边无投影。' },
    { fn: 'CardFlush', title: '无内边距 flush', description: '内容自带行内边距（折叠行、列表行）时用 flush，只留外框；classList 挂业务高亮，viewRef 拿节点做滚动到可见，onLayout 按卡宽排内容。', wide: true },
    { fn: 'CardSectionHeader', title: '区块标题', description: 'SectionHeader 的 hint、extra（计数）、icon、action；卡片外的设置分区也用它，字号字重不再各写各的。卡里的小节（录音、转写、处理记录）用 size="caption"。', wide: true },
  ],
  a11y: ['Card 默认是静态容器。需要标识分组时可给 accessibilityLabel，组内的按钮和列表行各自负责交互。', 'SectionHeader 的标题是读屏标题，层级默认 3（caption 默认 4）；用在栏或页面级的标题时用 level 改成 2 或 1。'],
  dos: ['折叠行、列表行装进卡时用 flush，不再手写 rounded-* border', 'tile 卡放在 plane 上', 'outline / muted 放在白底上', '窄栏、右栏用 size="sm"', '区块标题统一用 SectionHeader（卡片内外同一个）', '卡里的小节标题用 SectionHeader size="caption"，不手写 caption 字'],
  donts: ['手写 rounded-* bg-card border p-*', 'tile 直接放在白底上（投影不成立）', '卡片套卡片'],
  related: ['surface', 'stat-card', 'divider'],
  en: {
    title: 'Card',
    summary: 'The one way to put content in a rounded box: tile floats on the gray plane, outline sits on a white background, and muted is a light gray inset block; the SectionHeader section title works both inside and outside cards.',
    examples: {
      CardSurfaces: { title: 'Compact status cards', description: 'The xs outline has smaller corners and 8 × 4 padding. Use a tinted fill, a secondary surface with a status border, or inverse with primary foreground content.', touch: 'On phones xs keeps 8 × 4 padding, and outline cards use the same 24 radius as grouped cards (iOS 26).' },
      CardUsage: { title: 'Usage', description: 'Defaults to outline, md: a group on a white background, with SectionHeader for the title and trailing action.' },
      CardTile: { title: 'Tile card', description: 'Small cards on dashboards and settings pages: placed on bg-plane, with no border and a shadow; it only works on the gray background.', touch: 'On phones the page itself is the plane, so tiles sit directly on it with the same 16 side margin as other content.' },
      CardSizes: { title: 'Sizes and muted', description: 'md has 21 padding, sm has 13 (right panel, narrow columns); muted is an explanatory block on a light gray fill, with no border or shadow.', touch: 'On phones md has 16 padding and sm 12; muted is a light gray note block with no border or shadow.' },
      CardFlush: { title: 'Flush', description: 'Use flush when the content brings its own row padding (disclosure rows, list rows), keeping only the frame; classList carries a business highlight, viewRef gets the node for reveal, and onLayout lays content out by card width.' },
      CardSectionHeader: { title: 'Section title', description: 'SectionHeader’s hint, extra (a count), icon and action; settings sections outside cards use it too, so font size and weight aren’t written ad hoc. Sections inside a card (recording, transcript, history) use size="caption".' },
    },
    a11y: ['Card is a static container. Give it an accessibilityLabel when the group needs a name. Buttons and rows inside it own their interactions.', 'SectionHeader’s title is a screen reader heading, level 3 by default (4 for caption); pass level for a pane (2) or page (1) title.'],
    dos: ['Use flush for cards holding disclosure or list rows instead of hand-writing rounded-* border', 'Put tile cards on the plane', 'Put outline / muted on a white background', 'Use size="sm" in narrow columns and the right panel', 'Use SectionHeader for every section title (the same one inside and outside cards)', 'Use SectionHeader size="caption" for sections inside a card instead of hand-writing caption text'],
    donts: ['Hand-write rounded-* bg-card border p-*', 'Put a tile directly on a white background (the shadow doesn’t work)', 'Nest cards in cards'],
  },
}
