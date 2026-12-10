import { canonicalPageKey } from '../docs/page-aliases'
// 组件库画廊：库测试与截图都开它，不开主应用。
// 以组件库的视角组织：左侧按分类导航，顶栏切外观与品牌主题，每页 = 用途 + 覆盖组件 + 该用 / 不该用 + 实时示例；「总览」保留全部组件一页铺开的基线
import { Scroll, Text, View, keymap, signal, windowSize } from 'nsh'
import type { InputRef, ViewRef } from 'nsh'
import { Card, FocusRegion, HelpTip, getIconStyle, setIconStyle, ScrollArea, SearchField, Segmented, SelectMenu, SelectTrigger, Sidebar, SidebarGroup, SidebarItem, Tag, ToastHost, ContextMenuHost, scrollbarTheme } from 'nacre'
import { DOC_LOCALES, LOCALE_LABELS } from '../docs/locale'
import { g, galleryLocale, pageLabel, setGalleryLocale } from './gallery/lang'
import { GROUPS, DESKTOP_PAGES as PAGES } from './gallery/pages'
import type { GalleryPage } from './gallery/pages'
import { ApiSection } from './gallery/ApiSection'
import { ComponentDocPage, GuideDocPage } from './gallery/DocPage'
import type { DocNav } from './gallery/DocPage'
import { ReadingPane, readingScroll } from './gallery/ReadingPane'
import type { ReadingNav } from './gallery/ReadingPane'
import { DENSITY_OPTIONS, PRESETS, RADIUS_OPTIONS, STYLE_OPTIONS, applyPreset, applyScheme, applySeed, applyStyle, preset, seed, styleOption } from './gallery/themes'

type Scheme = 'system' | 'light' | 'dark'

function TopBar(props: { page: GalleryPage; scheme?: Scheme }) {
  const scheme = signal<Scheme>(props.scheme ?? 'system')
  let schemeFocus: (() => void) | undefined
  return (
    // 区域②：F6 进来落在「外观」的选中项
    <FocusRegion id="gallery-topbar" order={2} class="shrink-0" entry={() => schemeFocus}>
    <View testID="gallery-topbar" class="min-h-14 py-2 shrink-0 px-5 flex-row flex-wrap items-center gap-3 border-b border-border">
      <Text class="text-title font-semibold text-foreground">{pageLabel(props.page.key, props.page.label)}</Text>
      <View class="flex-1" />
      {/* 语言：组件库文案、示例数据、文档正文一起切（gallery/lang.ts） */}
      <Text class="text-small text-muted-foreground">{g('语言')}</Text>
      <SelectMenu
        testID="gallery-locale"
        accessibilityLabel={g('语言')}
        options={DOC_LOCALES.map((l) => ({ value: l, label: LOCALE_LABELS[l] }))}
        value={galleryLocale()}
        onChange={(value) => setGalleryLocale(value as never)}
        searchable={false}
        trigger={(open) => <SelectTrigger class="w-[120px]" size="sm" expanded={open()} value={LOCALE_LABELS[galleryLocale()]} accessibilityLabel={g('语言')} />}
      />
      <Text class="text-small text-muted-foreground">{g('外观')}</Text>
      <Segmented
        testID="gallery-scheme"
        focusRef={(focus) => (schemeFocus = focus)}
        size="sm"
        accessibilityLabel={g('外观')}
        value={scheme()}
        onChange={(value) => {
          scheme.set(value)
          applyScheme(value)
        }}
        options={[
          { value: 'system', label: g('跟随系统') },
          { value: 'light', label: g('浅色') },
          { value: 'dark', label: g('深色') },
        ]}
      />
    </View>
    </FocusRegion>
  )
}

/** 风格种子（ADR 0015）：品牌、圆角、密度三个种子推出整套 token，组件代码不改；照 reui UI SDK「Change a seed」 */
function SeedBar() {
  let presetFocus: (() => void) | undefined
  return (
    // 区域③：F6 进来落在「品牌」的选中项；五组分段各一个 Tab 停点，组内 ←→
    <FocusRegion id="gallery-seeds" order={3} class="shrink-0" entry={() => presetFocus}>
    {/* 窄窗折行（1100 宽放不下一行，评分 B7：密度被裁掉、焦点落在看不见的地方）；组间 24、标签与控件 8：五组分段并排时靠留白分组 */}
    <View testID="gallery-seeds" class="min-h-11 shrink-0 px-5 py-2 flex-row flex-wrap items-center gap-x-6 gap-y-2 border-b border-border bg-plane">
      {/* 说明紧跟组名：放行尾时窄窗会单独折到第二行 */}
      <View class="flex-row items-center gap-1">
        <Text class="text-small font-medium text-foreground">{g('风格种子')}</Text>
        <HelpTip text={g('风格是一组种子（圆角 + 密度）；控件、菜单项、列表行、表格行都跟随种子（ADR 0015）')} />
      </View>
      <View class="w-px h-4 bg-border" />
      {/* 「标签 + 控件」作为一个折行单位：窄窗折行时标签不会留在上一行行尾（评分 B9） */}
      <View class="flex-row items-center gap-2">
        <Text class="text-small text-muted-foreground">{g('品牌')}</Text>
        {/* 当前品牌色的色点：bg-brand 随 setTheme 下一帧就变，直接看出主题换了 */}
        <View class="w-3 h-3 rounded-full bg-brand" />
        <Segmented testID="gallery-preset" focusRef={(focus) => (presetFocus = focus)} size="xs" accessibilityLabel={g('品牌')} value={preset()} onChange={(value) => applyPreset(value)} options={PRESETS.map((p) => ({ value: p.key, label: g(p.label) }))} />
      </View>
      <View class="flex-row items-center gap-2">
        <Text class="text-small text-muted-foreground">{g('风格')}</Text>
        <Segmented testID="gallery-style" size="xs" accessibilityLabel={g('风格')} value={styleOption()} onChange={(value) => applyStyle(value)} options={STYLE_OPTIONS.map((o) => ({ ...o, label: g(o.label) }))} />
      </View>
      <View class="flex-row items-center gap-2">
        <Text class="text-small text-muted-foreground">{g('图标')}</Text>
        <Segmented testID="gallery-icon-style" size="xs" accessibilityLabel={g('图标风格')} value={getIconStyle()} onChange={(value) => setIconStyle(value)} options={[{ value: 'uniform', label: g('等宽') }, { value: 'variable', label: g('变宽') }]} />
      </View>
      <View class="flex-row items-center gap-2">
        <Text class="text-small text-muted-foreground">{g('圆角')}</Text>
        <Segmented testID="gallery-radius" size="xs" accessibilityLabel={g('圆角')} value={seed().radius} onChange={(value) => applySeed({ radius: value })} options={RADIUS_OPTIONS.map((o) => ({ ...o, label: g(o.label) }))} />
      </View>
      <View class="flex-row items-center gap-2">
        <Text class="text-small text-muted-foreground">{g('密度')}</Text>
        <Segmented testID="gallery-density" size="xs" accessibilityLabel={g('密度')} value={seed().density} onChange={(value) => applySeed({ density: value })} options={DENSITY_OPTIONS.map((o) => ({ ...o, label: g(o.label) }))} />
      </View>
    </View>
    </FocusRegion>
  )
}

/** 分类页的页头：用途、覆盖的组件、该用 / 不该用（总览页只有用途） */
function PageHeader(props: { page: GalleryPage }) {
  return (
    <View testID={`gallery-page-${props.page.key}`} class="gap-4 pb-2">
      <Text class="text-body text-muted-foreground">{props.page.summary}</Text>
      <If when={props.page.components.length > 0}>
        <View class="flex-row flex-wrap gap-1.5">
          <Each of={props.page.components} key={(name) => name}>
            {(name) => <Tag tone="neutral" label={name()} />}
          </Each>
        </View>
      </If>
      <If when={props.page.dos.length > 0}>
        <View class="flex-row gap-4">
          <Rules title="该用" tone="success" items={props.page.dos} />
          <Rules title="不该用" tone="destructive" items={props.page.donts} />
        </View>
      </If>
    </View>
  )
}

function Rules(props: { title: string; tone: 'success' | 'destructive'; items: string[] }) {
  return (
    <Card variant="muted" size="sm" class="flex-1">
      <View class="flex-row">
        <Tag tone={props.tone} label={props.title} />
      </View>
      <Each of={props.items} key={(item) => item}>
        {(item) => <Text class="text-small text-foreground">{`· ${item()}`}</Text>}
      </Each>
    </Card>
  )
}

/** 上一页 / 下一页：按导航顺序 */
function pageNav(key: string): { prev: DocNav; next: DocNav } {
  const i = PAGES.findIndex((p) => p.key === key)
  const at = (n: number): DocNav => (PAGES[n] ? { key: PAGES[n]!.key, label: pageLabel(PAGES[n]!.key, PAGES[n]!.label) } : null)
  return { prev: at(i - 1), next: at(i + 1) }
}

/** embedded：嵌在文档站里，站点顶栏已有品牌，侧栏不再重复。onOpenDoc：给了就是站点里的精简组件页（只留示例，文字在站点组件文档页，见 ComponentDocPage）。autoFocus：首帧把焦点放到侧栏当前项（原生画廊总是这样；嵌入时只有整页画廊要，刷新后直接按键就能用） */
export function Gallery(props: { initialPage?: string; scheme?: Scheme; onNavigate?: (key: string) => void; embedded?: boolean; autoFocus?: boolean; onOpenDoc?: (key: string) => void } = {}) {
  const initialPage = canonicalPageKey(props.initialPage ?? 'overview')
  const current = signal(PAGES.some((p) => p.key === initialPage) ? initialPage! : 'overview')
  // 侧栏高亮与正文分开：高亮跟键盘立即走，正文在连按时等停下再换（换页要重建整页，
  // 每按一下都换会在重页上掉帧，↑↓ 连按显得拖，2026-11-30 用户反馈）
  const highlighted = signal(current())
  let settleTimer: ReturnType<typeof setTimeout> | undefined
  let lastChoice = 0
  const navigate = (key: string) => {
    if (settleTimer) { clearTimeout(settleTimer); settleTimer = undefined }
    highlighted.set(key)
    if (key === current()) return
    current.set(key)
    props.onNavigate?.(key)
  }
  const choose = (key: string) => {
    const now = Date.now()
    const rapid = now - lastChoice < 260
    lastChoice = now
    if (!rapid) return navigate(key)
    highlighted.set(key)
    if (settleTimer) clearTimeout(settleTimer)
    settleTimer = setTimeout(() => navigate(key), 160)
  }
  const query = signal('')
  // 导航搜索：按页名与覆盖的组件名过滤（不区分大小写）
  const match = (p: GalleryPage) => {
    const q = query().trim().toLowerCase()
    return !q || p.label.toLowerCase().includes(q) || pageLabel(p.key, p.label).toLowerCase().includes(q) || p.components.some((c) => c.toLowerCase().includes(q))
  }
  const page = () => PAGES.find((p) => p.key === current()) ?? PAGES[0]!
  // 区域①的入口：当前页那一项；它被搜索过滤掉时落在搜索框
  const navItems = new Map<string, ViewRef>()
  let navSearch: InputRef | undefined
  let compactNav: ViewRef | undefined
  const narrow = () => windowSize().width < 720
  const navEntry = () => {
    if (narrow()) return compactNav ? () => compactNav?.focus() : null
    const item = match(page()) ? navItems.get(current()) : undefined
    if (item) return () => item.focus()
    return navSearch ? () => navSearch?.focus() : null
  }
  const focusNav = () => navEntry()?.()
  // 进了正文的示例（页签、代码块、控件）之后 ←→ 归控件自己：Esc 从正文任何位置回到侧栏当前项。
  // 弹层开着时 Esc 先被弹层的取消接走；输入框里不抢 Esc（notEditing）
  keymap.bind({ escape: () => focusNav() }, { when: 'notEditing' })
  let firstLayout = true
  let pane: ViewRef | undefined
  let pendingPage: string | undefined
  const atReadingEntry = signal(false)
  const readingNav = (key: string): ReadingNav => ({
    backToNav: focusNav,
    onEntryFocus: (focused) => atReadingEntry.set(focused),
    paneReady(node) {
      if (current() !== key) return
      pane = node
      if (pendingPage === key) { pendingPage = undefined; node.focus() }
    },
  })
  const focusPage = (key: string) => {
    if (current() === key && pane) return pane.focus()
    pendingPage = key
    navigate(key)
  }
  return (
    <View testID="ui-gallery" class="flex-1 bg-sidebar p-1.5">
    {/* 同应用的壳（ADR 0029）：窗口底色上一张内容卡（圆角 14、一条结构线），导航是卡里的二级导航栏，和正文用一条结构线分开 */}
    <View class="flex-1 rounded-xl bg-background border border-border overflow-hidden" classList={{ 'flex-row': !narrow() }} onLayout={() => {
      if (firstLayout) { firstLayout = false; if (!props.embedded || props.autoFocus) focusNav() }
    }}>
      <If when={narrow()} else={
      <View class="h-full border-r border-border">
      <Sidebar width={224} testID="gallery-shell-nav">
        <FocusRegion id="gallery-nav" order={1} class="flex-1 min-h-0" entry={navEntry}>
        <If when={!props.embedded}>
          {/* 对齐：标题、搜索框、分组标题、导航图标共用侧栏卡内的两条左缘——高亮块的左沿（卡内 8）与内容左沿（卡内 16） */}
          <View class="px-2 pt-3 pb-2 gap-0.5">
            <Text class="text-title font-semibold text-foreground">Nacre</Text>
            <Text class="text-caption text-muted-foreground">{g('NSH 组件库 · 画廊与基线')}</Text>
          </View>
        </If>
        <View class="pb-2" classList={{ 'pt-3': !!props.embedded }}>
          <SearchField testID="gallery-nav-search" inputRef={(node) => (navSearch = node)} size="sm" value={query()} onChange={(value) => query.set(value)} onSubmit={() => {
            const first = PAGES.find(match)
            if (first) { navigate(first.key); navItems.get(first.key)?.focus() }
          }} placeholder={g('搜索组件')} />
        </View>
        {/* 40 页放不下一屏：导航单独滚动 */}
        <View role="navigation" accessibilityLabel={g('组件')} class="flex-1 min-h-0">
        <ScrollArea fade class="flex-1 min-h-0">
          <Each of={[...GROUPS]} key={(group) => group}>
            {(group) => (
              <If when={PAGES.some((p) => p.group === group() && match(p))}>
                <SidebarGroup title={g(group())} collapsed={false}>
                  <Each of={PAGES.filter((p) => p.group === group() && match(p))} key={(p) => p.key}>
                    {(p) => (
                      <SidebarItem
                        testID={`gallery-go-${p().key}`}
                        buttonRef={(node) => navItems.set(p().key, node)}
                        icon={p().icon}
                        label={pageLabel(p().key, p().label)}
                        selected={highlighted() === p().key}
                        // 画廊：↑↓ 直接切页（像 Finder 侧栏）
                        arrowActivates
                        navGroup="gallery"
                        onPress={() => choose(p().key)}
                        onEnterContent={() => focusPage(p().key)}
                        // 组件列表只占一个 Tab 停点：Tab 直接进正文，Shift+Tab 回搜索框
                        tabOut={{ next: () => focusPage(highlighted()), previous: () => navSearch?.focus() }}
                      />
                    )}
                  </Each>
                </SidebarGroup>
              </If>
            )}
          </Each>
        </ScrollArea>
        </View>
        <Text class="px-2 pt-1 text-caption text-muted-foreground">
          {g(!atReadingEntry() ? '↑↓ 选组件　→ 看正文' : page().doc?.kind === 'component' ? '← / Esc 回侧栏　→ 进示例' : '← / Esc 回侧栏　Tab 走控件')}
        </Text>
        </FocusRegion>
      </Sidebar>
      </View>
      }>
        <FocusRegion id="gallery-nav" order={1} class="shrink-0" entry={navEntry}>
          <View class="px-3 pt-2">
            <SelectMenu
              block
              testID="gallery-compact-nav"
              accessibilityLabel={g('搜索组件')}
              options={PAGES.map((p) => ({ value: p.key, label: pageLabel(p.key, p.label) }))}
              value={current()}
              onChange={(key) => navigate(key)}
              trigger={(open) => <SelectTrigger block testID="gallery-compact-nav" expanded={open()} viewRef={(node) => { compactNav = node }} prefix={g('组件库')} value={pageLabel(page().key, page().label)} accessibilityLabel={g('搜索组件')} />}
            />
          </View>
        </FocusRegion>
      </If>
      <View class="flex-1 min-h-0 min-w-0">
        <View class="flex-1">
          <View class="flex-1 overflow-hidden">
            <TopBar page={page()} scheme={props.scheme} />
            <SeedBar />
            {/* 换页、换语言重建内容：每页的示例状态各自独立，滚动回顶；示例里的 tx() 初值跟着换 */}
            <Each of={[`${current()}|${galleryLocale()}`]} key={(key) => key}>
              {() => {
                pane = undefined
                const p = page()
                const navigation = readingNav(p.key)
                if (p.doc) {
                  const nav = pageNav(p.key)
                  return p.doc.kind === 'guide' ? (
                    <GuideDocPage doc={p.doc} prev={nav.prev} next={nav.next} onNavigate={focusPage} navigation={navigation} />
                  ) : (
                    <ComponentDocPage doc={p.doc} group={p.group} examples={p.examples ?? {}} extras={p.sections}
                      prev={nav.prev} next={nav.next} onNavigate={focusPage} navigation={navigation} onOpenDoc={props.onOpenDoc}
                      labelOf={(key) => { const match = PAGES.find((item) => item.key === key); return match ? pageLabel(key, match.label) : key }} />
                  )
                }
                const reading = readingScroll()
                return (
                  <ReadingPane nav={navigation} label={pageLabel(p.key, p.label)} scroll={reading}>
                    <Scroll testID="gallery-scroll" class="flex-1" scrollbar={scrollbarTheme()} ref={reading.ref} onLayout={reading.onLayout} onScroll={reading.onScroll} scrollEventThrottle={50}>
                      <View class="p-5 gap-6">
                        <PageHeader page={p} />
                        <Each of={p.sections} key={(_, index) => index}>
                          {(Section) => {
                            const Render = Section()
                            return <Render />
                          }}
                        </Each>
                        <ApiSection components={p.components} />
                      </View>
                    </Scroll>
                  </ReadingPane>
                )
              }}
            </Each>
          </View>
        </View>
      </View>
    </View>
      <ToastHost />
      <ContextMenuHost />
    </View>
  )
}
