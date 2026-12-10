import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'tag',
  title: '标签 Tag',
  summary: '状态与标记的方角小标签：dot 表状态、text 表分类标记、soft 整块着色，outline / dashed 是标签行里的小操作；可点、可选、可删。人与分组用圆胶囊 Pill。',
  status: 'stable',
  components: ['Tag', 'ToneDot'],
  usage: { fn: 'TagUsage', title: '用法' },
  examples: [
    { fn: 'TagVariants', title: '外观', description: 'dot 浅灰底 + 色点，彩色只落在点上，列表与详情里同一个状态长得一样；text 浅灰底 + 状态色字；soft 状态色淡底；outline 是「+N / 收起」，也用在灰底、选中底上的静态标记（text 的浅灰底在同色底上看不出框）；dashed 是「+ 添加标签」，或表示「没有」（知识库文章缺的语种）。sm 18（默认）用在行内，md 20 用在表格与详情。', touch: '手机上只读标签 sm 20 / md 24、圆角 5；可点、可删的标签是 32 高的胶囊，点击区补到 44。dot、text、soft、outline、dashed 的用法同桌面。' },
    { fn: 'TagTones', title: '色调', description: 'neutral / success / warning / destructive / info / brand 六种色调，quiet 是「默认值」（常规客诉这类），不占底色。icon 放在文字前。' },
    { fn: 'TagPressable', title: '可点与展开', description: '给 onPress 就可点（质检标签定位到条目），悬停加深一档；「+N / 收起」这类控制展开的标签传 expanded。', touch: '给 onPress 就可点（质检标签定位到条目），按下加深一档；「+N / 收起」这类控制展开的标签传 expanded。' },
    { fn: 'TagSelectable', title: '可选、可删、添加', description: '备注标签：selected 选中换底并在行尾打勾，未选中的给 onRemove 放删除钮，勾与删除钮共用一个槽，切换时宽度不变；末尾用 dashed 标签添加。删掉一个后用 removeRef 把焦点交给相邻标签的删除钮，键盘可以连删。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦到可点的标签；可删的标签，删除钮单独一站' },
    { keys: 'Space / Return', action: '按下（切换选中、展开）；在删除钮上删掉标签，焦点交给 removeRef 指定的位置' },
  ],
  a11y: [
    'dot-plain 不画底色，不传 tone 则只显示文字。用于表格枚举和授权状态；不是坐席在线标识。',
    '只有可点的标签是 button，读屏名是 label；静态标签只是文字。',
    '可选 / 可删的标签整枚不是按钮：文字那段是按钮，删除钮是旁边并排的另一个按钮，读屏名默认「删除」（removeLabel 可改）。',
    'selected 报选中态，expanded 报展开态；选中时打勾，不只靠颜色区分。',
  ],
  dos: ['状态用 dot，标记用 text，强调用 soft', '可选标签选中时打勾', '同一列的状态用同一种长相和尺寸'],
  donts: ['用颜色作为唯一区分', '用 Tag 表示人、技能、分组（用 Pill）', '用 Tag 做普通按钮'],
  related: ['presence', 'badge', 'button'],
  en: {
    title: 'Tag',
    summary: 'A small square-cornered label for status and markers: dot for status, text for category markers, soft for a fully tinted tag, and outline / dashed for small actions in a tag row. It can be pressable, selectable and removable. Use the rounded Pill for people and groups.',
    examples: {
      TagUsage: { title: 'Usage' },
      TagVariants: { title: 'Variants', description: 'dot is a light gray fill with a colored dot; color lands only on the dot, so a status looks the same in lists and details. text is a light gray fill with status-colored text; soft is a faint status-colored fill; outline is “+N / Show less”, and also a static marker on a gray or selected fill (text’s light gray fill disappears on a fill of the same color); dashed is “+ Add tag”, or marks something missing (a language a knowledge-base article lacks). sm 18 (default) goes inline, md 20 in tables and details.', touch: 'On phones read-only tags are 20 (sm) / 24 (md) with radius 5; pressable and removable tags are 32 pills with a 44 tap area. dot, text, soft, outline and dashed are used as on desktop.' },
      TagTones: { title: 'Tones', description: 'Six tones: neutral / success / warning / destructive / info / brand. quiet is for “default values” (like a regular case) and takes no fill. icon goes before the text.' },
      TagPressable: { title: 'Pressable and expandable', description: 'With onPress the tag is pressable (a QA tag jumps to its entry) and darkens one step on hover; tags that control expansion, like “+N / Show less”, pass expanded.', touch: 'With onPress it is tappable (a QA tag jumps to its entry) and darkens on press; tags that expand or collapse (“+N / Less”) pass expanded.' },
      TagSelectable: { title: 'Selectable, removable, add', description: 'Note tags: selected changes the fill and adds a checkmark at the end; unselected tags get a remove button via onRemove. The checkmark and remove button share one slot, so the width doesn’t change when toggling. A dashed tag at the end adds a tag. After a removal, removeRef hands the focus to a neighboring tag’s remove button, so the keyboard can keep removing.' },
    },
    keyboard: ['Focus a pressable tag; on a removable tag, the remove button is a separate stop', 'Press (toggle selection, expand); on a remove button, remove the tag and move the focus where removeRef points'],
    a11y: [
      'Use dot-plain for unboxed enum values and authorization states. Without a tone it renders text alone. Agent presence is a different status.',
      'Only pressable tags are buttons, with label as the accessible name; static tags are just text.',
      'A selectable / removable tag is not a single button: the text part is a button, and the remove button is a separate button beside it, named “Delete” by default (change it with removeLabel).',
      'selected announces the selected state and expanded the expanded state; selection adds a checkmark instead of relying on color alone.',
    ],
    dos: ['Use dot for status, text for markers, soft for emphasis', 'Show a checkmark on selected tags', 'Give statuses in one column the same look and size'],
    donts: ['Use color as the only distinction', 'Use Tag for people, skills or groups (use Pill)', 'Use Tag as an ordinary button'],
  },
}
