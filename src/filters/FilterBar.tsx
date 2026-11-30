import { Text, View, computed, effect, signal, untracked } from 'nsh'
import type { InputRef, JSX } from 'nsh'
import { Badge } from '../Badge'
import { DropdownMenu } from '../DropdownMenu'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { uiText } from '../../text'
import { FilterChip } from './FilterChip'
import { KeywordSearch } from './KeywordSearch'
import type { FilterField, FilterValues } from './types'
import { FOCUS_RING, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE, TOUCH } from '../textSize'

export type FilterBarProps = {
  fields: FilterField[]
  values: FilterValues
  onChange: (values: FilterValues) => void
  /**
   * inline（默认）：关键词框 + 平铺芯片，放不下的收进「更多 N」，查询页的筛选栏。
   * collapsed：工具行只有一个「筛选」按钮（带生效条件数），点开逐项挑字段再编辑，生效条件以可删芯片排在下一行、没有条件不出这一行；
   * 不带外边距，嵌在卡片、抽屉这类窄区域里。创建时读一次
   */
  mode?: 'inline' | 'collapsed'
  /** 关键词框选中的字段，由调用方持久化（inline） */
  keywordField?: string
  onKeywordField?: (key: string) => void
  keywordRef?: (node: InputRef) => void
  /** 「更多」展开态在本次运行内按它记忆（每页一个），不进 Storage */
  memoryKey?: string
  onRefresh?: () => void
  refreshing?: boolean
  onClear?: () => void
  leading?: JSX.Element
  /** 刷新与清空之间的工具位（常用筛选） */
  tools?: JSX.Element
  /** 右侧：表格设置、导出等 */
  trailing?: JSX.Element
}

const isText = (f: FilterField) => (f.type === 'text' || f.type === 'int') && !f.render && !f.chip
const expandedMemory = new Map<string, boolean>()
const CHIP_GAP = 8
const MIN_CHIP_ROOM = 176

/**
 * 收起时可见的芯片：rank -1（有值）一定可见、放不下就换行，其余按 rank 从小到大占一行剩下的位置（同档按原顺序）；
 * 显示仍按原顺序。宽度没量全时先全放，量完再收
 */
function fitRow(fields: FilterField[], rank: (f: FilterField) => number, widths: Record<string, number>, room: number, moreWidth: number): Set<string> {
  const all = new Set(fields.map((f) => f.key))
  if (room <= 0 || fields.some((f) => widths[f.key] === undefined)) return all
  const total = fields.reduce((sum, f) => sum + widths[f.key] + CHIP_GAP, 0)
  if (total <= room) return all
  const budget = room - moreWidth - CHIP_GAP
  const picked = new Set<string>()
  let used = 0
  for (const group of [-1, 0, 1, 2].map((r) => fields.filter((f) => rank(f) === r))) {
    for (const f of group) {
      const w = widths[f.key] + CHIP_GAP
      if (rank(f) >= 0 && used + w > budget) continue
      picked.add(f.key)
      used += w
    }
  }
  return picked
}

/** 网页版 QueryTable 的 FilterBar：关键词搜索 · 筛选芯片（默认一行，放不下的收进「更多 N」）· 刷新 / 工具位 / 清空筛选，右侧放表格设置与导出 */
export function FilterBar(props: FilterBarProps) {
  return untracked(() => props.mode === 'collapsed') ? collapsedBar(props) : inlineBar(props)
}

function actions(props: FilterBarProps) {
  return (
    <>
      <View class="shrink-0 flex-row items-center">
        <If when={props.onRefresh}>
          <IconButton icon="refresh" testID="filter-refresh" label={uiText('ui.filter.refresh')} loading={props.refreshing === true} onPress={() => props.onRefresh?.()} />
        </If>
        {props.tools}
        <If when={props.onClear}>
          <IconButton icon="eraser" testID="filter-clear-all" label={uiText('ui.common.reset')} onPress={() => props.onClear?.()} />
        </If>
      </View>
      <View class="shrink-0 flex-row items-center gap-1">{props.trailing}</View>
    </>
  )
}

/** 收起档：「筛选」按钮 → 字段菜单（有值的打勾）→ 选中的字段以芯片出现在下一行并打开它的编辑器；关掉时仍没值就收回 */
function collapsedBar(props: FilterBarProps) {
  const openKey = signal<string | null>(null)
  const adding = signal<string | null>(null)
  const active = () => props.fields.filter((f) => !!props.values[f.key])
  const shown = () => props.fields.filter((f) => !!props.values[f.key] || adding() === f.key)
  const count = () => active().length
  const setValue = (key: string, value: string | undefined) => {
    const current = untracked(() => props.values)
    if ((value ?? '') === (current[key] ?? '')) return
    const next = { ...current }
    if (value) next[key] = value
    else delete next[key]
    props.onChange(next)
  }
  const pick = (key: string) => {
    adding.set(key)
    // 字段菜单收起、焦点交还按钮之后再开编辑器，免得编辑器刚开就被菜单的收尾关掉
    setTimeout(() => openKey.set(key), 0)
  }
  const openChange = (key: string, open: boolean) => {
    openKey.set(open ? key : null)
    if (!open && untracked(adding) === key) adding.set(null)
  }
  const buttonLabel = () => (count() > 0 ? `${uiText('ui.filter.title')}, ${uiText('ui.filter.more_active', [count()])}` : uiText('ui.filter.title'))
  return (
    <View testID="record-filter-bar" class="gap-2">
      <View class="flex-row items-center gap-2">
        {props.leading}
        <DropdownMenu
          align="start"
          items={() =>
            props.fields.map((f) => ({
              label: f.label,
              checked: !!props.values[f.key],
              disabled: f.disabled === true,
              onSelect: () => pick(f.key),
            }))
          }
          trigger={(open) => (
            <View
              role="button"
              testID="filter-menu"
              accessibilityLabel={buttonLabel()}
              accessibilityState={{ expanded: open() }}
              class={`shrink-0 flex-row items-center gap-1 h-(--control-h-sm) px-(--control-px-sm) rounded-(--r-control-sm) ${TRANSITION.color} active:bg-selected-tint ${FOCUS_RING} ${POINTER}`}
              classList={{ 'bg-selected-tint': open(), 'hover:bg-hover-tint': !open(), '-ml-2.5': !props.leading }}
            >
              <Icon name="filter" size={14} color="muted-foreground" />
              <Text class={`${TEXT_SIZE.small} text-foreground`}>{uiText('ui.filter.title')}</Text>
              <Badge testID="filter-menu-count" count={count()} label={uiText('ui.filter.more_active', [count()])} />
            </View>
          )}
        />
        <View class="flex-1" />
        {actions(props)}
      </View>
      <If when={shown().length > 0}>
        <View testID="filter-chips" class="flex-row flex-wrap items-center gap-2">
          <Each of={shown()} key={(field) => field.key}>
            {(field) => (
              <FilterChip
                field={field()}
                value={props.values[field().key] ?? ''}
                open={openKey() === field().key}
                onOpenChange={(open) => openChange(field().key, open)}
                onChange={(value) => setValue(field().key, value)}
                onRemove={() => setValue(field().key, undefined)}
              />
            )}
          </Each>
        </View>
      </If>
    </View>
  )
}

function inlineBar(props: FilterBarProps) {
  const expanded = signal(props.memoryKey ? (expandedMemory.get(props.memoryKey) ?? false) : false)
  const openKey = signal<string | null>(null)
  const widths = signal<Record<string, number>>({})
  const flowWidth = signal(0)
  const headWidth = signal(0)
  const moreWidth = signal(72)
  const textFields = computed(() => props.fields.filter(isText))
  const chipFields = computed(() => props.fields.filter((f) => !isText(f)))
  /** 有值的芯片一定可见：它们并排要的宽（不含「更多」）；宽度没量到时按 0 */
  const valuedWidth = () => {
    const w = widths()
    return chipFields()
      .filter((f) => !!props.values[f.key])
      .reduce((sum, f) => sum + (w[f.key] ?? 0) + CHIP_GAP, 0)
  }
  // 收起时芯片排在搜索框右侧；那里窄到放不下一枚芯片 +「更多」，或放不下全部有值芯片并排 +「更多」时（时间、发起方、有效会话三枚会一枚一行竖着叠），
  // 芯片整体换到下一行、占满整行
  const room = computed(() => {
    const beside = flowWidth() - headWidth() - CHIP_GAP
    return beside >= Math.max(MIN_CHIP_ROOM, valuedWidth() + moreWidth()) ? beside : flowWidth()
  })
  /** 收起时可见行的成员。只在这些时机重算：挂载后第一次量全宽度、用户点更多 / 收起、收起的芯片获得值、芯片区宽度变化或放不下（保留现有成员）；清除只让芯片变空，不降级 */
  const members = signal<Set<string> | null>(null)
  const refit = (keep: ReadonlySet<string>) => {
    const values = untracked(() => props.values)
    // 有值的一定可见（放不下就换行，生效的条件不藏进「更多」），再是常驻的，再是原本就在可见行的
    const rank = (f: FilterField) => (values[f.key] ? -1 : f.pinned === true ? 0 : keep.has(f.key) ? 1 : 2)
    const next = fitRow(untracked(chipFields), rank, untracked(widths), untracked(room), untracked(moreWidth))
    const current = untracked(members)
    if (current && current.size === next.size && [...next].every((key) => current.has(key))) return
    members.set(next)
  }
  const measured = () => room() > 0 && chipFields().length > 0 && chipFields().every((f) => widths()[f.key] !== undefined)
  let lastFields = ''
  effect(() => {
    const keys = chipFields()
      .map((f) => f.key)
      .join(',')
    if (keys === lastFields) return
    lastFields = keys
    untracked(() => members.set(null))
  })
  effect(() => {
    if (members() === null && measured()) untracked(() => refit(new Set()))
  })
  // 收起时有值的芯片必须可见（如外部预设、常用筛选带进来的值）；展开时第二行起的芯片被填值不挪位（正在编辑的芯片不能跳到第一行），收起时再按值重排
  effect(() => {
    const current = members()
    const values = props.values
    if (!expanded() && current && chipFields().some((f) => values[f.key] && !current.has(f.key))) untracked(() => refit(current))
  })
  let lastRoom = 0
  effect(() => {
    const width = room()
    if (width === lastRoom) return
    lastRoom = width
    untracked(() => {
      const current = members()
      if (current && measured()) refit(current)
    })
  })
  effect(() => {
    const current = members()
    if (!current || !measured()) return
    const used = chipFields().reduce((sum, f) => (current.has(f.key) ? sum + (widths()[f.key] ?? 0) + CHIP_GAP : sum), 0)
    const folds = chipFields().some((f) => !current.has(f.key))
    if (used > room() - (folds ? moreWidth() + CHIP_GAP : 0) + 0.5) untracked(() => refit(current))
  })
  const toggleExpanded = () => {
    const next = !untracked(expanded)
    expanded.set(next)
    if (props.memoryKey) expandedMemory.set(props.memoryKey, next)
    if (!next) refit(untracked(members) ?? new Set())
  }
  const firstRow = computed(() => members() ?? new Set(chipFields().map((f) => f.key)))
  const shown = () => chipFields().filter((f) => firstRow().has(f.key))
  const hidden = () => chipFields().filter((f) => !firstRow().has(f.key))
  const canFold = () => hidden().length > 0
  const measure = (key: string, width: number) => {
    if (untracked(widths)[key] !== width) widths.update((map) => ({ ...map, [key]: width }))
  }
  const setValue = (key: string, value: string | undefined) => {
    const current = untracked(() => props.values)
    if ((value ?? '') === (current[key] ?? '')) return
    const next = { ...current }
    if (value) next[key] = value
    else delete next[key]
    props.onChange(next)
  }
  const moreLabel = () => (expanded() ? uiText('ui.common.collapse') : `${uiText('ui.common.more')} ${hidden().length}`)
  /** 收进「更多」里已经生效的条件数：收起时条件看不见，至少让人知道有几条在起作用 */
  const hiddenActive = () => (expanded() ? 0 : hidden().filter((f) => !!props.values[f.key]).length)
  const moreA11y = () => (hiddenActive() > 0 ? `${moreLabel()}, ${uiText('ui.filter.more_active', [hiddenActive()])}` : moreLabel())
  const chip = (field: FilterField) => (
    <View class="shrink-0" onLayout={(e) => measure(field.key, e.bounds.size.width)}>
      <FilterChip
        field={field}
        value={props.values[field.key] ?? ''}
        open={openKey() === field.key}
        onOpenChange={(open) => openKey.set(open ? field.key : null)}
        onChange={(value) => setValue(field.key, value)}
        onRemove={() => setValue(field.key, undefined)}
      />
    </View>
  )

  const more = () => (
    <View
      role="button"
      testID="filter-more"
      accessibilityLabel={moreA11y()}
      accessibilityState={{ expanded: expanded() }}
      onPress={toggleExpanded}
      onLayout={(e) => moreWidth.set(e.bounds.size.width)}
      class={`shrink-0 flex-row items-center gap-1 h-(--control-h-sm) px-(--field-px-sm) rounded-(--r-control-sm) ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint ${FOCUS_RING} ${POINTER}`}
    >
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{moreLabel()}</Text>
      <Badge testID="filter-more-active" count={hiddenActive()} label={uiText('ui.filter.more_active', [hiddenActive()])} />
      {/* 与芯片同一行、同一种箭头：芯片箭头 10（component-standard.md §2），可交互不用 text-tertiary */}
      <Icon name={expanded() ? 'chevron-up' : 'chevron-down'} size={10} color="muted-foreground" />
    </View>
  )

  // 手机：第一行只放撑满的关键字框（字段切换 + 输入），芯片从第二行起折行，刷新 / 重置排在芯片行尾
  // （320 宽英文里字段名 + 两个按钮会把输入挤到 0 宽，2026-11-27 手机评审）
  if (TOUCH) return (
    <View testID="record-filter-bar" class="gap-2 px-3 py-2.5">
      <View class="flex-row items-center">
        <View class="flex-1 min-w-0 flex-row items-center gap-2" onLayout={() => headWidth.set(0)}>
          {props.leading}
          <If when={textFields().length > 0}>
            <KeywordSearch
              fields={textFields()}
              field={props.keywordField ?? ''}
              onField={(key) => props.onKeywordField?.(key)}
              values={props.values}
              onSearch={props.onChange}
              inputRef={props.keywordRef}
            />
          </If>
        </View>
      </View>
      <View class="flex-row items-start gap-1">
        <View testID="filter-chips" onLayout={(e) => flowWidth.set(e.bounds.size.width - 6)}
          class="flex-1 min-w-0 flex-row flex-wrap items-center gap-2 p-[3px] -m-[3px]">
          <Each of={shown()} key={(field) => field.key}>
            {(field) => chip(field())}
          </Each>
          <If when={expanded()}>
            <Each of={hidden()} key={(field) => field.key}>
              {(field) => chip(field())}
            </Each>
          </If>
          <If when={canFold()}>{more()}</If>
        </View>
        {actions(props)}
      </View>
    </View>
  )
  return (
    <View testID="record-filter-bar" class="flex-row items-start gap-2 px-[13px] py-2.5">
      {/* 搜索、芯片、更多在同一个流里从左往右排，折行都回到左缘；内边距只为不裁掉焦点环 */}
      <View
        testID="filter-chips"
        onLayout={(e) => flowWidth.set(e.bounds.size.width - 6)}
        class="flex-1 min-w-0 flex-row flex-wrap items-center gap-2 p-[3px] -m-[3px]"
      >
        <View class="max-w-full min-w-0 flex-row flex-wrap items-center gap-2" onLayout={(e) => headWidth.set(e.bounds.size.width)}>
          {props.leading}
          <If when={textFields().length > 0}>
            <KeywordSearch
              fields={textFields()}
              field={props.keywordField ?? ''}
              onField={(key) => props.onKeywordField?.(key)}
              values={props.values}
              onSearch={props.onChange}
              inputRef={props.keywordRef}
            />
          </If>
        </View>
        <Each of={shown()} key={(field) => field.key}>
          {(field) => chip(field())}
        </Each>
        <If when={expanded()}>
          <Each of={hidden()} key={(field) => field.key}>
            {(field) => chip(field())}
          </Each>
        </If>
        <If when={canFold()}>{more()}</If>
      </View>
      {actions(props)}
    </View>
  )
}
