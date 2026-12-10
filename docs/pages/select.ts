import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'select',
  title: '选择 Select',
  summary: '从一组选项里选一个。SelectMenu 管弹层与选项（nsh/base 的 Select，列表弹在触发器下方、不盖住触发器），SelectTrigger 是表单里的触发器；选项多于 10 个出搜索行，按标题过滤。',
  status: 'stable',
  components: ['SelectTrigger', 'SelectMenu'],
  usage: { fn: 'SelectUsage', title: '用法', description: '把 SelectTrigger 传给 trigger，打开态和关闭态由菜单同步。自定义按钮需要根据开合切换外观时，使用 trigger 的函数写法。' },
  examples: [
    { fn: 'SelectStates', title: '状态', description: '占位、出错（invalid）、禁用。出错时配 Field 给错误文字，不只靠红边。' },
    { fn: 'SelectTones', title: '状态色', description: '选项是状态（已解决 / 解决中 / 未解决）时给 tone：选项文字和触发器的值前面都有一个状态点，颜色同列表里 Tag 的 dot。只要有一项带色，每行文字前都留这一列（没色的行空着），触发器显示值时也留：值前的点离触发器左沿 13，和选项行的点同一竖线。不是状态的选项不给。' },
    { fn: 'SelectPrefix', title: '前缀与图标', description: '触发器的值前面可以有前缀（prefix，「热线：」）或行首图标（leading）。展开后选项照常从菜单左边排（离浮层左沿 13，与前缀、图标同一竖线），浮层里不为对齐值加缩进；浮层外缘贴着触发器外缘。触发器按最长选项加上前缀、图标的宽留宽，换值时宽度与行尾箭头不动。' },
    { fn: 'SelectSizes', title: '尺寸', description: '与 TextField、Button 同一套尺寸档，同一行的控件用同一档。' },
  ],
  keyboard: [
    { keys: 'Space / Return / ↓', action: '展开' },
    { keys: '↑ ↓', action: '在选项间移动' },
    { keys: 'Return', action: '选中并收起' },
    { keys: 'Esc', action: '收起，焦点回到触发器' },
    { keys: 'Tab / ⇧Tab', action: '收起并移走焦点' },
  ],
  a11y: ['触发器读作组合框：名称是字段名（「语言」），值是当前项（「简体中文」），展开态读作 expanded。', 'accessibilityLabel 必填，写字段名。', '选项要按别名搜（英文名、拼音）时用组合框页的 ComboboxPopover。'],
  dos: ['5–10 个互斥选项', '表单里配 Field 给标签与错误文字'],
  donts: ['2–5 个且都要一眼看到时用（用 Segmented）', '选项超过 10 个不给搜索（用组合框）'],
  related: ['combobox', 'segmented', 'field'],
  en: {
    title: 'Select',
    summary: 'Picks one option from a set. SelectMenu owns the popup and the options (nsh/base Select; the list opens below the trigger, not over it), SelectTrigger is the trigger in a form; more than 10 options get a search row that filters by title.',
    examples: {
      SelectUsage: { title: 'Usage', description: 'Pass SelectTrigger as the trigger to follow the menu’s open state. Use the function form for a custom button whose appearance depends on that state.' },
      SelectStates: { title: 'States', description: 'Placeholder, invalid and disabled. Pair invalid with a Field that says what is wrong, not the red border alone.' },
      SelectTones: { title: 'Status colors', description: 'Give tone when the options are statuses (resolved, in progress, unresolved). A status dot sits before the option text and the trigger value, in the color of a Tag dot in lists. Once any option has a color, every row keeps that column, and so does the trigger: its dot is 13 pt from the trigger\'s left edge, in line with the row dots. Leave it out for options that are not statuses.' },
      SelectPrefix: { title: 'Prefix and icon', description: 'The trigger value can follow a prefix (“Hotline: ”) or a leading icon. Opened, the options start from the menu\'s left edge as usual (13 pt in, in line with the prefix or icon); the menu adds no indent to line up with the value. The popup edges stay on the trigger edges. The trigger reserves room for the longest option plus the prefix or icon, so its width and trailing arrow stay put when the value changes.' },
      SelectSizes: { title: 'Sizes', description: 'The same size steps as TextField and Button; controls in one row share one step.' },
    },
    keyboard: ['Open', 'Move between options', 'Choose and close', 'Close; the focus goes back to the trigger', 'Close and move the focus on'],
    a11y: ['The trigger reads as a combo box: its name is the field (“Language”), its value the chosen option (“English”), and it reads as expanded while open.', 'accessibilityLabel is required: the field’s name.', 'To search options by alias (an English name, pinyin), use ComboboxPopover from the Combobox page.'],
    dos: ['5–10 mutually exclusive options', 'In a form, pair it with a Field for the label and the error'],
    donts: ['Use it for 2–5 options that should all be visible at once (use Segmented)', 'Offer more than 10 options without search (use Combobox)'],
  },
}
