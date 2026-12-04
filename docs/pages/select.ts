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
      SelectSizes: { title: 'Sizes', description: 'The same size steps as TextField and Button; controls in one row share one step.' },
    },
    keyboard: ['Open', 'Move between options', 'Choose and close', 'Close; the focus goes back to the trigger', 'Close and move the focus on'],
    a11y: ['The trigger reads as a combo box: its name is the field (“Language”), its value the chosen option (“English”), and it reads as expanded while open.', 'accessibilityLabel is required: the field’s name.', 'To search options by alias (an English name, pinyin), use ComboboxPopover from the Combobox page.'],
    dos: ['5–10 mutually exclusive options', 'In a form, pair it with a Field for the label and the error'],
    donts: ['Use it for 2–5 options that should all be visible at once (use Segmented)', 'Offer more than 10 options without search (use Combobox)'],
  },
}
