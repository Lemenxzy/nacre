import type { InputRef, ViewRef } from 'nsh'
import { Storage, Text, View, computed, signal } from 'nsh'
import { Button, FOCUS_RING, Icon, IconButton, Kbd, ScrollArea, SearchField, Segmented, SidebarGroup, SidebarItem, toast } from 'nacre'
import gallery from '../../docs/gallery.json'
import { tx } from '../../docs/i18n'
import { examplesForDevice } from '../../docs/types'
import { DESKTOP_PAGES, GROUPS, type GalleryPage } from './pages'
import { g, pageLabel } from './lang'
import { TileArt } from './TileArt'
import { matchingPages } from './search'

const { featured } = gallery
const favoriteKey = 'nacre.gallery.favorites'
export const components = DESKTOP_PAGES.filter(p => p.doc?.kind === 'component')
export const categories = GROUPS.map(group => ({
  group, items: components.filter(p => p.group === group),
})).filter(section => section.items.length)
export const exampleCount = (page: GalleryPage) => page.doc?.kind === 'component' ? examplesForDevice(page.doc, 'desktop').length : 0
export const componentName = (page: GalleryPage) => (page.doc?.kind === 'component' && page.doc.components[0]) || page.components[0] || page.label
const rank = (page: GalleryPage) => featured.includes(page.key) ? featured.indexOf(page.key) : featured.length

/** 离开目录查文档时保留检索条件，只有收藏跨窗口重启保存。 */
export function createCatalog() {
  const query = signal('')
  const group = signal('')
  const order = signal<'featured' | 'name'>('featured')
  const favorites = signal<string[]>([])
  const restored = Storage.getItem(favoriteKey).then(raw => {
    const keys = JSON.parse(raw ?? '[]')
    if (Array.isArray(keys)) favorites.set(components.filter(page => keys.includes(page.key)).map(page => page.key))
  }).catch(() => {})
  const toggle = async (key: string) => {
    await restored
    favorites.update(keys => keys.includes(key) ? keys.filter(id => id !== key) : [...keys, key])
    try {
      await Storage.setItem(favoriteKey, JSON.stringify(favorites()))
    } catch {
      toast.show({ tone: 'warning', message: tx('收藏仅在本次会话有效', 'Favorites are available for this session only', 'お気に入りは今回のみ有効です', '收藏僅在本次工作階段有效') })
    }
  }
  const results = computed(() => {
    const scope = group()
    const filtered = components.filter(p => !scope || (scope === '*' ? favorites().includes(p.key) : p.group === scope))
    const priority = order() === 'featured'
    return [...matchingPages(filtered, query())].sort((a, b) =>
      (priority ? rank(a) - rank(b) : 0) || componentName(a).localeCompare(componentName(b)))
  })
  const navItems = new Map<string, ViewRef>()
  let input: InputRef | undefined
  return {
    query, group, order, results, favorites, toggle, navItems,
    inputRef(node: InputRef) { input = node },
    focusSearch() { input?.focus(); input?.setSelection(0, query().length) },
    focusGroup() { navItems.get(group())?.focus() },
    clear() { query.set(''); group.set('') },
  }
}

type CatalogState = ReturnType<typeof createCatalog>
const allLabel = () => tx('全部组件', 'All components', 'すべて', '全部元件')
const savedLabel = () => tx('我的收藏', 'Favorites', 'お気に入り', '我的收藏')
export function CatalogSidebar(props: { state: CatalogState; collapsed: boolean }) {
  const state = props.state
  const count = (n: number) => <Text class="text-small text-muted-foreground tabular-nums">{String(n)}</Text>
  return (
    <ScrollArea class="flex-1 min-h-0" fade>
      <View class="gap-2">
        <SidebarGroup collapsed={props.collapsed}>
          <SidebarItem icon="dashboard" label={allLabel()} collapsed={props.collapsed} testID="catalog-all" navGroup="categories" arrowActivates
            buttonRef={node => state.navItems.set('', node)} selected={!state.group()} onPress={state.clear} onEnterContent={state.focusSearch}
            trailing={props.collapsed ? undefined : count(components.length)} />
          <SidebarItem icon="star" label={savedLabel()} collapsed={props.collapsed} testID="catalog-favorites" navGroup="categories" arrowActivates
            buttonRef={node => state.navItems.set('*', node)} selected={state.group() === '*'} onPress={() => state.group.set('*')} onEnterContent={state.focusSearch}
            trailing={props.collapsed ? undefined : count(state.favorites().length)} />
        </SidebarGroup>
        <SidebarGroup title={tx('分类', 'Categories', 'カテゴリー', '分類')} collapsed={props.collapsed}>
          <Each of={categories} key={item => item.group}>
            {item => (
              <SidebarItem testID={`catalog-group-${item().group}`} navGroup="categories" arrowActivates
                icon={item().items[0]!.icon} label={g(item().group)} selected={state.group() === item().group}
                collapsed={props.collapsed} buttonRef={node => state.navItems.set(item().group, node)}
                trailing={props.collapsed ? undefined : count(item().items.length)}
                onPress={() => state.group.set(item().group)} onEnterContent={state.focusSearch} />
            )}
          </Each>
        </SidebarGroup>
      </View>
    </ScrollArea>
  )
}

export function Catalog(props: { state: CatalogState; compact: boolean; onNavigate: (id: string) => void }) {
  const state = props.state
  const width = signal(800)
  const columns = () => Math.max(1, Math.min(5, Math.floor((width() + 12) / 212)))
  const clear = () => state.clear()
  const all = allLabel()
  const saved = savedLabel()
  const count = () => state.results().length
  const title = () => !state.group() ? all : state.group() === '*' ? saved : g(state.group())
  return (
    <View testID="gallery-page-catalog" class="gap-5" onLayout={e => width.set(e.bounds.size.width)}>
      <View class="flex-row items-center flex-wrap gap-3">
        <Text class="text-heading font-semibold text-foreground">{g('组件画廊')}</Text>
        <View class="flex-1" />
        <Segmented testID="catalog-sort" accessibilityLabel={tx('顺序', 'Sort', '並び順', '排序')}
          value={state.order()} onChange={state.order.set} size="xs"
          options={[{ value: 'featured', label: tx('精选优先', 'Featured', 'おすすめ順', '精選優先') }, { value: 'name', label: 'A – Z' }]} />
      </View>
      <View class="flex-row gap-2 items-center">
        <View class="flex-1 min-w-0">
          <SearchField testID="catalog-search" inputRef={state.inputRef} trailing={<If when={!state.query()}><Kbd bare>⌘ K</Kbd></If>} placeholder={tx('搜索组件名、导出或示例', 'Find components, exports or examples', '名前・エクスポート・使用例を検索', '搜尋元件名稱、匯出或範例')}
            value={state.query()} onChange={state.query.set} onSubmit={() => { const first = state.results()[0]; if (first) props.onNavigate(first.key) }} />
        </View>
        <If when={props.compact}><Button testID="catalog-favorites" icon={state.group() === '*' ? 'star-filled' : 'star'}
          variant={state.group() === '*' ? 'primary' : 'outline'} onPress={() => state.group.set(state.group() === '*' ? '' : '*')}>
          {`${saved}  ${state.favorites().length}`}
        </Button></If>
      </View>
      <If when={props.compact}>
        <View class="flex-row flex-wrap gap-1.5">
          <Button size="xs" testID="catalog-all" variant={!state.group() ? 'primary' : 'ghost'} onPress={clear}>{all}</Button>
          <Each of={categories} key={item => item.group}>
            {item => <Button size="xs" testID={`catalog-group-${item().group}`}
              variant={state.group() === item().group ? 'primary' : 'ghost'} onPress={() => state.group.set(item().group)}>
              {`${g(item().group)}  ${item().items.length}`}
            </Button>}
          </Each>
        </View>
      </If>
      <Text class="text-small text-muted-foreground">{`${title()}   /   ${count()}`}</Text>
      <If when={!count()}>
        <View class="items-center gap-3 py-12">
          <Icon name={state.group() === '*' ? 'star' : 'search'} size={24} color="muted-foreground" />
          <Text class="text-body text-muted-foreground">{state.group() === '*' && !state.favorites().length
            ? tx('点选卡片上的星标，收藏常用组件。', 'Star a component to save it here.', '星印でお気に入りに追加できます。', '點選卡片上的星號，收藏常用元件。')
            : tx('未找到匹配的组件', 'No matching components', '該当するコンポーネントなし', '找不到相符的元件')}</Text>
          <Button testID="catalog-clear" onPress={clear}>{all}</Button>
        </View>
      </If>
      <View class="flex-row flex-wrap gap-3">
        <Each of={state.results()} key={item => item.key}>
          {item => {
            const page = item()
            const favorite = () => state.favorites().includes(page.key)
            const label = componentName(page)
            const total = exampleCount(page)
            return (
              <View class="relative" style={{ width: Math.floor((width() + 12) / columns()) - 12 }}>
                <View role="button" testID={`catalog-open-${page.key}`} accessibilityLabel={label} onPress={() => props.onNavigate(page.key)}
                  class={`rounded-xl border border-border overflow-hidden hover:border-brand/50 transition-colors duration-150 ${FOCUS_RING}`}>
                  <TileArt page={page} />
                  <View class="px-3 py-3 gap-1">
                    <Text class="text-body-lg text-foreground font-semibold truncate">{pageLabel(page.key, page.label)}</Text>
                    <Text class="text-small text-muted-foreground">{g(page.group) + '  ·  ' + tx(`${total} 个示例`, `${total} examples`, `使用例 ${total} 件`, `${total} 個範例`)}</Text>
                  </View>
                </View>
                <View class="absolute right-2 top-2">
                  <IconButton icon="star" size="xs" pressed={favorite()} pressedIcon="star-filled" testID={`catalog-star-${page.key}`}
                    label={(favorite() ? tx('取消收藏', 'Unstar', 'お気に入りから削除', '取消收藏') : tx('收藏', 'Star', 'お気に入りに追加', '收藏')) + ' ' + label}
                    onPress={() => state.toggle(page.key)} />
                </View>
              </View>
            )
          }}
        </Each>
      </View>
    </View>
  )
}
