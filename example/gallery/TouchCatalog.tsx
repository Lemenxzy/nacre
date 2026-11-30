import { Scroll, Text, View, computed, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Avatar, Button, Switch, Tag, TouchComboboxSheet, TouchGroup, TouchNavigationBar, TouchRow, TouchSearchField, TouchValueRow, hairlineBottom, hairlineTop } from 'nacre'
import { tx } from '../../docs/i18n'
import { localizeDoc } from '../../docs/locale'
import { ExampleBlock, phoneText } from './DocPage'
import type { PhoneLayout } from './DocPage'
import { g, galleryLocale, pageLabel } from './lang'
import { PAGES } from './pages'
import { DESKTOP_ONLY, categories, categoryFor } from './touchCategories'
import type { GalleryPage } from './pages'

type Entry = {
  key: string
  group: string
  label: () => string
  alias?: string
  names: readonly string[]
  /** 触控专属页的一句用途（组件文档页的导语来自文档） */
  summary?: () => string
  render: () => JSX.Element
}

function chatLabels() {
  return [
    { value: 'new', tone: 'info', label: tx('新客户', 'New customer', '新規顧客', '新客戶') },
    { value: 'follow', tone: 'warning', label: tx('待回访', 'Follow up', '要フォロー', '待回訪') },
    { value: 'done', tone: 'success', label: tx('已完成', 'Complete', '完了', '已完成') },
  ] as const
}

function chatLabelIcon(value: string) {
  const tag = chatLabels().find((item) => item.value === value)
  if (!tag) return null
  // 标签的色调用一个 8pt 色点交代（同 Tag 的 dot 外观），不做着色方块 + 图标
  return <View class="w-2 h-2 rounded-full" classList={{ 'bg-info': tag.tone === 'info', 'bg-warning': tag.tone === 'warning', 'bg-success': tag.tone === 'success' }} />
}


const touchGroup = '触控组件'
const groupTitle = (name: string) => name === touchGroup ? tx('触控组件', 'Touch controls', 'タッチ操作', '觸控元件') : g(name)

/** 触控专属页：示例取自对应组件文档页（代码切换、说明同其他页），页面只是把它们单独列成一个入口 */
const touchEntries: Entry[] = [
  { key: 'touch-action', group: touchGroup, label: () => tx('触控按钮', 'Touch action', 'タッチボタン', '觸控按鈕'), names: ['TouchAction', 'TouchGroup', 'TouchRow'], summary: () => tx('分组行与行尾的触控按钮：图标可以小于 48 的点击区。', 'Grouped rows and trailing touch buttons: the icon can be smaller than the 48 tap area.', 'グループ行と行末のタッチボタン：アイコンは 48 のタップ領域より小さくてよい。', '分組行與行尾的觸控按鈕：圖示可以小於 48 的點擊區。'), render: () => <TouchDemo page="list" fn="ListTouchActions" /> },
  { key: 'touch-picker', group: touchGroup, label: () => tx('底部多选面板', 'Multi-select sheet', '複数選択シート', '底部多選面板'), names: ['TouchComboboxSheet', 'TouchSheet', 'TouchSearchField', 'TouchValueRow'], summary: () => tx('从底部弹出的选择面板：单选点行即选，多选点「确认选择」提交。', 'A selection sheet from the bottom: tap a row for single choice, tap Apply for multiple.', '下から出る選択シート：単一選択は行をタップ、複数選択は「確定」で反映。', '從底部彈出的選擇面板：單選點行即選，多選點「確認選擇」提交。'), render: () => <TouchDemo page="combobox" fn="ComboboxTouchLabels" /> },
  { key: 'touch-cascader', group: touchGroup, label: () => tx('级联选择面板', 'Cascading picker', '階層選択シート', '級聯選擇面板'), names: ['TouchCascader', 'TouchCascaderSheet', 'TouchTrigger'], summary: () => tx('逐级进入的选择面板：点有下一级的行进入，选叶子写回整条路径。', 'A drill-down picker: tap a row with children to go deeper, pick a leaf to write back the full path.', '階層をたどる選択シート：下位のある行で進み、末端を選ぶとパス全体を反映。', '逐級進入的選擇面板：點有下一級的列進入，選葉子寫回整條路徑。'), render: () => <TouchDemo page="cascader" fn="CascaderTouchPicker" /> },
  { key: 'touch-navigation', group: touchGroup, label: () => tx('标题栏与底部导航', 'Title and tab bars', 'タイトル・タブバー', '標題列與底部導覽'), names: ['TouchNavigationBar', 'TouchTabBar'], summary: () => tx('页面顶部的标题栏和底部的一级导航，底部导航自带安全区与未读角标。', 'The title bar at the top and primary navigation at the bottom, with the safe area and unread badges built in.', '上部のタイトルバーと下部のメインナビ。下部ナビはセーフエリアと未読バッジを含む。', '頁面頂部的標題列和底部的一級導覽，底部導覽自帶安全區與未讀角標。'), render: () => <TouchDemo page="rail-tabs" fn="RailTabsTouchNavigation" /> },
]

/** 从组件文档页取一个示例，按手机示例块（组标题、代码切换、白卡、脚注）显示 */
function TouchDemo(props: { page: string; fn: string }) {
  const page = PAGES.find((item) => item.key === props.page)
  const doc = page?.doc
  if (!page || doc?.kind !== 'component') return null
  const example = () => {
    const content = localizeDoc(doc, galleryLocale()).doc
    return [content.usage, ...content.examples].find((ex) => ex.fn === props.fn)
  }
  return <If when={example()}>{(ex) => <ExampleBlock pageKey={doc.key} example={ex()} render={page.examples?.[props.fn]} phone phoneLayout={PHONE_LAYOUT[props.fn]} />}</If>
}

function ComponentExamples(props: { page: GalleryPage }) {
  const doc = props.page.doc
  if (doc?.kind !== 'component') return null
  const content = () => localizeDoc(doc, galleryLocale()).doc
  const usage = () => content().usage
  // 页首一段导语（组件名 + 一句话用途），之后每个示例一组；组间 24，同 iOS 分组列表的组距
  return <View class="gap-6">
    <PageIntro names={props.page.components} summary={content().touchSummary ?? phoneText(content().summary)} />
    <ExampleBlock pageKey={doc.key} example={usage()} render={props.page.examples?.[usage().fn]} phone phoneLayout={PHONE_LAYOUT[usage().fn]} />
    <Each of={content().examples} key={(ex) => ex.fn}>
      {(ex) => <ExampleBlock pageKey={doc.key} example={ex()} render={props.page.examples?.[ex().fn]} phone phoneLayout={PHONE_LAYOUT[ex().fn]} />}
    </Each>
  </View>
}

/** 示例自己就是整行或分组卡的，不再套一层留白白卡（见 ExampleBlock 的 PhoneLayout） */
const PHONE_LAYOUT: Record<string, PhoneLayout> = {
  TextFieldTouchNote: 'bare', ListTouchActions: 'bare', ComboboxTouchLabels: 'bare', FilterBarCollapsed: 'flush', RadioWithDescription: 'flush',
  // 列表、单选整行、滚动区、骨架行：手机上去掉示例自带的描边，直接铺在白卡里
  ...Object.fromEntries(['ListUsage', 'ListTwoLine', 'ListManage', 'ListDisabledCompound', 'ListFixedHeight', 'RadioRows',
    'ScrollAreaUsage', 'ScrollAreaPlain', 'ScrollAreaHorizontal', 'SkeletonListRow'].map((fn) => [fn, 'flush' as const])),
  ComboboxTouchForm: 'flush', RailTabsTouchNavigation: 'bare',
  // 指标卡放在 plane 上（看板的版式），手机页底就是 plane，示例直接放在页底上
  StatCardUsage: 'bare', StatCardDetail: 'bare', StatCardSelectable: 'bare', StatCardStates: 'bare', CardTile: 'bare',
  // 示例自带描边框（会话流、空态区、列表框、输入外框…）：套进白卡后两层圆角不同心，只留两侧边距放在灰底上
  ...Object.fromEntries([
    'ChatMessageUsage', 'ChatTimelineUsage', 'CardUsage', 'CardSurfaces', 'CardFlush',
    'FilterBarUsage', 'FilterBarOverflow',
    'SkeletonCard',
    'TabsUsage', 'TabsOverflow', 'ComposerUsage', 'ComposerStreaming', 'ComposerDisabled',
  ].map((fn) => [fn, 'framed' as const])),
  // 设置项示例本身是整行 TouchRow
  SwitchSettings: 'flush',
}

/** 详情页导语：组件名一行（次要色小字），下面一句用途；左缘对齐卡片边（16） */
function PageIntro(props: { names: readonly string[]; summary?: string }) {
  return <View class="px-4 gap-1">
    <Text class="text-m-caption text-text-secondary">{props.names.join(' · ')}</Text>
    <If when={props.summary}>{(text) => <Text class="text-m-small text-muted-foreground">{text()}</Text>}</If>
  </View>
}

const entries: Entry[] = [...PAGES.filter((p) => p.doc?.kind === 'component' && p.examples && !DESKTOP_ONLY.includes(p.key)).map((page) => ({
  key: page.key, group: page.group, alias: page.label, label: () => pageLabel(page.key, page.label), names: page.components,
  render: () => <ComponentExamples page={page} />,
})), ...touchEntries]

function shortLabel(label: string) {
  return label.replace(/^(.+[\u3000-\u9fff])\s+[A-Za-z][A-Za-z0-9 /-]*$/, '$1')
}

const categorizedEntries = entries.map((entry) => ({ entry, category: categoryFor(entry) }))
const catalogGroups = categories.map((category) => ({
  ...category,
  entries: categorizedEntries.filter((item) => item.category === category).map((item) => item.entry),
  samples: category.samples.map((key) => entries.find((entry) => entry.key === key)).filter((entry): entry is Entry => entry !== undefined),
}))

/** 组件行：iOS 分组列表的双行行（中文名 + 匹配到的 API 名），行尾箭头进入详情 */
function ComponentRows(props: { title?: string; entries: readonly Entry[]; onOpen: (key: string) => void; query?: string }) {
  return <TouchGroup title={props.title}>
    <Each of={props.entries} key={(entry) => entry.key}>
      {(entry) => {
        const api = () => entry().names.find((name) => name.toLowerCase().includes((props.query ?? '').toLowerCase())) ?? entry().names[0]
        // 英文界面里中文名就是 API 名（TextField / TextField），副行重复时不画
        return <TouchRow testID={`touch-go-${entry().key}`} chevron
        label={shortLabel(entry().label())}
        description={api().toLowerCase() === shortLabel(entry().label()).toLowerCase() ? undefined : api()}
        onPress={() => props.onOpen(entry().key)} />
      }}
    </Each>
  </TouchGroup>
}

function inputSections(controls: Entry[]) {
  const textInputs = ['text-field', 'touch-textarea', 'search-field', 'field']
  const toggles = ['checkbox', 'radio', 'choice-chip', 'switch', 'slider']
  return [
    { title: tx('文本输入', 'Text entry', 'テキスト入力', '文字輸入'), entries: controls.filter((entry) => textInputs.includes(entry.key)) },
    { title: tx('选项与筛选', 'Pickers & filters', '選択と絞り込み', '選項與篩選'), entries: controls.filter((entry) => !textInputs.includes(entry.key) && !toggles.includes(entry.key)) },
    { title: tx('勾选与调节', 'Toggles & sliders', '切り替えと調整', '勾選與調節'), entries: controls.filter((entry) => toggles.includes(entry.key)) },
  ]
}

export function hasTouchPage(key: string) {
  return entries.some((entry) => entry.key === key) || catalogGroups.some((group) => `category/${group.key}` === key)
}

export function TouchCatalogDetail(props: { pageKey: string; onOpen: (key: string) => void; onBack: () => void }) {
  const group = catalogGroups.find((item) => props.pageKey === `category/${item.key}`)
  const entry = entries.find((item) => item.key === props.pageKey)
  const title = group?.title ?? (entry && (() => shortLabel(entry.label())))
  if (!title) return null
  const scrolled = signal(false)
  const sections = () => group?.key === 'input' ? inputSections(group.entries) : [{ title: '', entries: group?.entries ?? [] }]
  const Render = entry?.render
  // 灰底（plane）+ 白卡分组，导航栏同底色；内容滚到栏下时才出现发丝分隔线（iOS 滚动边缘效果）
  return <View class="flex-1 bg-plane">
    <View classList={{ [hairlineBottom()]: scrolled() }}>
      <TouchNavigationBar testID="touch-detail-nav" title={title()}
        left={{ testID: 'touch-catalog-back', label: tx('返回', 'Back', '戻る', '返回'), back: true, onPress: props.onBack }} />
    </View>
    <Scroll testID={group ? `touch-category-page-${group.key}` : `touch-detail-${props.pageKey}`} class="flex-1"
      onScroll={(event) => scrolled.set(event.offset.y > 1)}>
      {group ? <View class="pt-2 pb-8 gap-6">
        <Each of={sections()} key={(section) => section.entries[0]!.key}>
          {(section) => <ComponentRows title={section().title || undefined} entries={section().entries} onOpen={props.onOpen} />}
        </Each>
      </View> : <View class="pt-2 pb-8 gap-6">
        {entry?.group === touchGroup && <PageIntro names={entry.names} summary={entry.summary?.()} />}
        {Render && <Render />}
      </View>}
    </Scroll>
  </View>
}

/**
 * 分类目录：一列分组行——分类名，下一行列代表控件，行尾是组件数和箭头。不放行首彩色图标块：
 * 八种颜色和分类本身没有关系，只是装饰（2026-11-27 去 AI 味）。整行可点，读屏名是分类名。
 */
function CategoryIndex(props: { onOpen: (key: string) => void }) {
  return <TouchGroup title={tx('按用途浏览', 'Browse by function', '用途別に探す', '按用途瀏覽')}>
    <Each of={catalogGroups} key={(group) => group.key}>
      {(group) => <TouchRow testID={`touch-category-${group().key}`} chevron
        label={group().title()}
        description={group().samples.slice(0, 2).map((sample) => shortLabel(sample.label())).join(' · ')}
        detail={String(group().entries.length)}
        onPress={() => props.onOpen(`category/${group().key}`)} />}
    </Each>
  </TouchGroup>
}

function ChatPreview() {
  const pinned = signal(false)
  const alerts = signal(true)
  const pinLabel = () => pinned() ? tx('已收藏', 'Saved', '保存済み', '已收藏') : tx('收藏', 'Save', '保存', '收藏')
  const toggleTitle = () => tx('消息提醒', 'Notifications', '通知', '訊息提醒')
  const editing = signal(false)
  const tags = signal<string[]>(['new'])
  const name = () => tx('林嘉怡', 'Lin Jiayi', '林嘉怡', '林嘉怡')
  const title = () => tx('会话标签', 'Chat labels', '会話ラベル', '會話標籤')
  return <View class="gap-1.5">
    <Text role="header" class="px-8 text-m-small font-medium text-muted-foreground">{tx('会话示例', 'Chat example', '会話の例', '會話範例')}</Text>
    <View class="mx-4 rounded-[12px] bg-card overflow-hidden">
      <View class="p-4 gap-3">
        <View class="flex-row items-center gap-3">
          <Avatar name={name()} size={44} tone={['letter-bg-3', 'letter-fg-3']} />
          <View class="flex-1 min-w-0 gap-0.5">
            <Text class="text-m-body font-semibold text-foreground">{name()}</Text>
            <Text class="text-m-small text-muted-foreground">{tx('想确认一下入金到账时间。', 'When will my deposit arrive?', '入金の反映時間を確認したいです。', '想確認一下入金到帳時間。')}</Text>
          </View>
        </View>
        <View class="flex-row items-center gap-2">
          <View testID="catalog-selected-tags" class="flex-1 min-w-0 flex-row flex-wrap gap-1">
            <Each of={chatLabels().filter((tag) => tags().includes(tag.value))} key={(tag) => tag.value}>
              {(tag) => <Tag label={tag().label} tone={tag().tone} variant="soft" size="md" />}
            </Each>
          </View>
          <Button testID="catalog-demo-tags" variant="ghost" size="md" trailingIcon="chevron-right"
            accessibilityLabel={title()} onPress={() => editing.set(true)}>{title()}</Button>
        </View>
      </View>
      <View class={`px-4 py-1 flex-row items-center justify-between gap-2 ${hairlineTop()}`}>
        <Button testID="catalog-demo-button" pressed={pinned()} size="md" variant="plain" class="px-0" icon={pinned() ? 'check' : 'star'} onPress={() => pinned.update((value) => !value)}>{pinLabel()}</Button>
        <View class="flex-row items-center gap-1">
          <Text class="text-m-small text-muted-foreground">{toggleTitle()}</Text>
          <Switch testID="catalog-demo-switch" checked={alerts()} onChange={(value) => alerts.set(value)} accessibilityLabel={toggleTitle()} />
        </View>
      </View>
    </View>
    <TouchComboboxSheet testID="catalog-label-sheet" open={editing()} title={title()} options={chatLabels()} leading={chatLabelIcon} multiple
      value={tags()} onChange={(value) => tags.set(value)} onDone={() => editing.set(false)} />
  </View>
}

export function TouchCatalog(props: { onOpen: (key: string) => void }) {
  const search = signal('')
  const chatPreview = <ChatPreview />
  const query = computed(() => search().trim().toLowerCase())
  const results = computed(() => catalogGroups.map((group) => ({
    group,
    entries: group.entries.filter((entry) => [group.title(), groupTitle(entry.group), entry.label(), entry.key, entry.alias ?? '', ...entry.names]
      .some((name) => name.toLowerCase().includes(query()))),
  })).filter((result) => result.entries.length))
  return <View class="flex-1 bg-plane">
    <View class="px-4 pt-3 pb-2 gap-3">
      <Text role="header" class="text-m-large font-semibold text-foreground">{g('组件库')}</Text>
      <TouchSearchField testID="touch-catalog-search" surface="card" placeholder={g('搜索组件')} value={search()} onChange={(v) => search.set(v)} />
    </View>
    <Scroll testID="touch-catalog-list" keyboardShouldPersistTaps="handled" class="flex-1">
      <View class="pt-3 pb-8 gap-6">
        <If when={!query()} else={
          <Each of={results()} key={(result) => result.group.key}>
            {(result) => <ComponentRows title={result().group.title()} entries={result().entries} query={query()} onOpen={props.onOpen} />}
          </Each>
        }>
          <CategoryIndex onOpen={props.onOpen} />
          {chatPreview}
        </If>
        <If when={query() && results().length === 0}>
          <View class="mx-8 items-start gap-1">
            <Text accessibilityLiveRegion="polite" class="text-m-body text-muted-foreground">{tx('没有匹配的组件', 'No matching components', '一致するコンポーネントはありません', '沒有相符的元件')}</Text>
            {/* 零结果给出下一步：清掉搜索回到目录 */}
            <Button testID="touch-catalog-clear-query" variant="link" size="xs" class="px-0" onPress={() => search.set('')}>{tx('清除搜索', 'Clear search', '検索をクリア', '清除搜尋')}</Button>
          </View>
        </If>
      </View>
    </Scroll>
  </View>
}
